// ============================================================================
// deck-page.js - WHAT CASE TO DECK'S BUTTONS DO
//
// What this file is for:
//   It opens the file, hands the words to a reader, and draws the slides beside
//   the business case. Finding and checking the facts happens in
//   src/case-to-deck/, not here.
// ============================================================================

import { readWithAI } from "../case-to-deck/ai-reader.js";
import { checkSums } from "../case-to-deck/check-sums.js";
import { drawSlides } from "../case-to-deck/draw-slides.js";
import { FACTS } from "../case-to-deck/facts.js";
import { openFile } from "../case-to-deck/open-file.js";
import { makePowerPoint } from "../case-to-deck/powerpoint.js";
import { readWithRules } from "../case-to-deck/rules-reader.js";
import { THEMES } from "../case-to-deck/slides.js";
import { PLACES, traceMissing } from "../case-to-deck/trace.js";
import { saveFile } from "../shared/save-file.js";
import { whereIs } from "../shared/source-check.js";
import { get, make, scrollToPart, showMessage } from "./helpers.js";
import { slideOnPage } from "./slide-view.js";

// What the page needs to remember
let ask = null;     // the connection to the AI, once there is one
let caseText = "";  // the business case the slides were made from
let facts = null;   // the facts on the slides, if there are any
let gaps = [];      // the facts that are missing, and where each was lost
let slides = [];    // what is drawn on each slide

// ----------------------------------------------------------------------------
// HELPERS
// ----------------------------------------------------------------------------

const say = (text, isProblem) => showMessage("deck-message", text, isProblem);

// Takes the slides off the page, so old ones never sit under a new case
function clearSlides() {
  facts = null;
  get("deck-result").hidden = true;
}

// Gets the text from the box, or says what's wrong and gives back nothing
function textToRead() {
  const text = get("case-text").value.trim();
  if (!text) say("Open a file first, or paste a business case in the box.", true);
  return text;
}

// ----------------------------------------------------------------------------
// showSlides - put everything on the page
//
// Goes in:   found, the checked facts
//            heldBack, what the AI said that didn't pass
//            howItWasRead, a sentence for the top
// ----------------------------------------------------------------------------
function showSlides(found, heldBack, howItWasRead) {
  facts = found;
  get("download-message").textContent = "";
  gaps = traceMissing(facts, caseText);
  const warnings = checkSums(facts);

  get("deck-title").textContent = `${FACTS.length - gaps.length} of ${FACTS.length} facts found`;
  get("deck-reader").textContent = howItWasRead;

  // Warnings go above the slides, where they can't be missed
  get("warnings").replaceChildren(
    ...warnings.map((warning) => {
      const box = make("div", "", "warning");
      box.append(make("strong", warning.title), make("p", warning.text));
      return box;
    })
  );

  showGaps();
  get("case-view").textContent = caseText;
  get("case-view").scrollTop = 0;
  showDeck();

  get("deck-held").replaceChildren(...heldBack.map((note) => make("li", note)));
  get("deck-held-box").hidden = heldBack.length === 0;

  get("deck-result").hidden = false;
  get("deck-title").focus({ preventScroll: true });
  scrollToPart(get("deck-result"));
}

// ----------------------------------------------------------------------------
// showGaps - list the missing facts under the place each one was lost
// ----------------------------------------------------------------------------
function showGaps() {
  get("gaps-box").hidden = gaps.length === 0;
  get("gaps-box").open = gaps.length <= 4; // a long list starts closed
  get("gaps-title").textContent = `Where the missing facts got lost (${gaps.length})`;

  get("gaps").replaceChildren(
    ...Object.entries(PLACES).flatMap(([place, heading]) => {
      const here = gaps.filter((gap) => gap.place === place);
      if (!here.length) return [];
      const list = make("ul");
      for (const gap of here) {
        // With a line to look at, the name is a button that shows it
        const name = make(gap.quote ? "button" : "strong", gap.name);
        if (gap.quote) name.dataset.fact = gap.id;
        const row = make("li");
        row.append(name, `: ${gap.why}`);
        list.append(row);
      }
      return [make("h4", heading), list];
    })
  );
}

// ----------------------------------------------------------------------------
// showDeck - draw the slides in the chosen color
// ----------------------------------------------------------------------------
function showDeck() {
  const theme = THEMES[get("theme").value];
  slides = drawSlides({ facts, gaps, warnings: checkSums(facts), theme });
  get("slides").replaceChildren(...slides.map((slide) => slideOnPage(slide, theme)));
}

// ----------------------------------------------------------------------------
// showLine - highlight the line in the business case that a fact came from
// ----------------------------------------------------------------------------
function showLine(id) {
  for (const button of get("slides").querySelectorAll("button")) {
    button.setAttribute("aria-pressed", button.dataset.fact === id);
  }

  // A missing fact may still have a line, such as "To be confirmed". If it has
  // none, go to the explanation of where it was lost.
  const quote = facts[id]?.quote ?? gaps.find((gap) => gap.id === id)?.quote;
  const place = quote && whereIs(quote, caseText);
  if (!place) {
    get("case-view").textContent = caseText; // take the old highlight away
    get("gaps-box").open = true;
    scrollToPart(get("gaps-box"));
    return;
  }
  const [start, end] = place;

  // Put the case back in three pieces: before, the highlighted line, and after
  const line = make("mark", caseText.slice(start, end));
  const view = get("case-view");
  view.replaceChildren(caseText.slice(0, start), line, caseText.slice(end));

  // Scroll inside the box so the line is near the middle
  view.scrollTop = line.offsetTop - view.offsetTop - view.clientHeight / 2;
  // On a phone the case is above the slides, so go up to it
  if (matchMedia("(max-width: 860px)").matches) scrollToPart(view);
}

// ----------------------------------------------------------------------------
// BUTTONS
// ----------------------------------------------------------------------------

// "Open a Word or text file": opens the hidden file picker
get("open-file").addEventListener("click", () => get("case-file").click());
get("case-file").addEventListener("change", async () => {
  const file = get("case-file").files[0];
  get("case-file").value = ""; // so the same file can be picked again
  if (!file) return;
  clearSlides();
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    get("case-text").value = await openFile(file.name, bytes);
    say(`Opened ${file.name}. ${ask ? "Now press Make draft slides." : ""}`);
  } catch (problem) {
    say(problem.message, true);
  }
});

// "Make draft slides": the main button
get("make-slides").addEventListener("click", async () => {
  const text = textToRead();
  if (!text) return;

  clearSlides();
  const controls = ["open-file", "make-slides", "no-ai", "clear-case", "case-text"].map(get);
  controls.forEach((c) => (c.disabled = true)); // no double clicks while waiting
  say("Claude is reading the business case. This takes a few seconds.");
  const started = Date.now();
  try {
    const result = await readWithAI(text, ask);
    const seconds = ((Date.now() - started) / 1000).toFixed(1);
    caseText = text;
    say("");
    showSlides(result.facts, result.heldBack, `Read by Claude in ${seconds} seconds, then checked by plain code.`);
  } catch (problem) {
    say(problem.message, true);
  } finally {
    controls.forEach((c) => (c.disabled = false)); // runs whether it worked or not
  }
});

// "Try it without AI": the simple reader, to show what the AI adds
get("no-ai").addEventListener("click", () => {
  const text = textToRead();
  if (!text) return;
  caseText = text;
  say("");
  showSlides(readWithRules(text), [], "Read by plain code, with no AI. It only understands lines written like \u201cEquipment: $48,000\u201d.");
});

// The color menu. Choosing one redraws the slides, and the file will match.
for (const [id, theme] of Object.entries(THEMES)) {
  const option = make("option", theme.name);
  option.value = id;
  get("theme").append(option);
}
get("theme").addEventListener("change", showDeck);

// "Download as PowerPoint"
get("download").addEventListener("click", async () => {
  const note = (text) => (get("download-message").textContent = text);
  get("download").disabled = true;
  note("Making the file...");
  try {
    await loadPowerPointLibrary();
    const libraries = { Library: window.PptxGenJS, Zip: window.JSZip };
    const file = await makePowerPoint(libraries, { slides, facts, gaps, theme: THEMES[get("theme").value] });
    const saved = await saveFile(fileName(), file);
    note(saved ? "Done. The speaker notes say where each fact came from." : "");
  } catch {
    note("The file didn't save. Try again.");
  } finally {
    get("download").disabled = false;
  }
});

// The library that writes PowerPoint files is large, so the page only gets it
// the first time someone presses the button
function loadPowerPointLibrary() {
  if (window.PptxGenJS) return;
  return new Promise((done, failed) => {
    const script = make("script");
    script.src = "lib/pptxgen.bundle.js";
    script.onload = done;
    script.onerror = failed;
    document.head.append(script);
  });
}

// "Calibration due-date tracking" becomes "draft-calibration-due-date-tracking.pptx"
function fileName() {
  const title = (facts.title?.value ?? "slides").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60).replace(/^-|-$/g, "");
  return `draft-${title || "slides"}.pptx`;
}

// "Clear the box": back to an empty page
get("clear-case").addEventListener("click", () => {
  get("case-text").value = "";
  clearSlides();
  say("");
});

// Changing the words makes the slides out of date, so take them away
get("case-text").addEventListener("input", clearSlides);

// Clicking a fact on a slide, or in the list of missing ones, shows its line
for (const place of ["slides", "gaps"]) {
  get(place).addEventListener("click", (event) => {
    const button = event.target.closest("button[data-fact]");
    if (button) showLine(button.dataset.fact);
  });
}

// ----------------------------------------------------------------------------
// START
// ----------------------------------------------------------------------------

// page.js calls this once it knows whether there is an AI here
export function startDeck(connection) {
  ask = connection;
  get("make-slides").disabled = !ask;
  if (!ask) say("The AI only works on the hosted page. Here you can still open a file and try it without AI.");
}
get("make-slides").disabled = true;
