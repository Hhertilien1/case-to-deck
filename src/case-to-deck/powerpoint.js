// ============================================================================
// powerpoint.js - MAKE THE POWERPOINT FILE
//
// What this file is for:
//   It draws the same slides as the page, but into a real .pptx file that a
//   person can open and change. The writing of the file itself is done by
//   PptxGenJS, a free library kept in lib/.
//
//   The line each fact came from goes in the speaker notes, so the proof stays
//   with the slides after they leave this page.
//
// Positions are in inches, on a slide that is 13.33 wide and 7.5 tall:
//   x  from the left    y  from the top    w  width    h  height
// ============================================================================

import { amountOf } from "./check-sums.js";
import { FACTS } from "./facts.js";
import { SLIDES } from "./slides.js";
import { PLACES } from "./trace.js";

const GREEN = "00463C", INK = "10201D", QUIET = "51625E", CORAL = "FF6F59", WHITE = "FFFFFF";
const GAP = { color: "8F2413", fill: { color: "FFD9D2" }, bold: true };
const factCalled = Object.fromEntries(FACTS.map((fact) => [fact.id, fact]));

// ----------------------------------------------------------------------------
// makePowerPoint - build the whole file
//
// Goes in:   Library, the PptxGenJS library, and Zip, the JSZip one inside it
//            facts, gaps and warnings, the same ones the page shows
// Comes out: the finished file, ready to save
// ----------------------------------------------------------------------------
export async function makePowerPoint({ Library, Zip }, { facts, gaps, warnings }) {
  const deck = new Library();
  deck.layout = "LAYOUT_WIDE";
  deck.title = facts.title?.value ?? "Draft review";
  deck.theme = { headFontFace: "Calibri", bodyFontFace: "Calibri" };
  addLayouts(deck);

  for (const { id, title, facts: ids } of SLIDES) {
    const slide = deck.addSlide({ masterName: id === "cover" ? "COVER" : "INSIDE" });
    slide.addText(id === "cover" ? deck.title : title, { placeholder: "title" });
    if (id === "cover") drawCover(slide, facts);
    else if (id === "cost") drawCosts(deck, slide, facts, ids);
    else drawFacts(slide, facts, ids, id === "why");
    slide.addNotes(notesFor(ids, facts, gaps));
  }

  // The last slide: what to settle before anyone presents this
  const last = deck.addSlide({ masterName: "INSIDE" });
  last.addText("Before the review", { placeholder: "title" });
  const open = [...warnings.map((w) => `${w.title}. ${w.text}`), ...gaps.map((g) => `${g.name}: ${PLACES[g.place].toLowerCase()}.`)];
  if (!open.length) open.push("All the facts were found and the numbers agree. Compare each one with the business case before presenting.");
  last.addText(
    open.map((text) => ({ text, options: { bullet: true, breakLine: true } })),
    { x: 0.7, y: 1.6, w: 11.9, h: 5.1, valign: "top", color: INK, fontSize: open.length > 9 ? 14 : 20, paraSpaceAfter: open.length > 9 ? 3 : 8 }
  );

  return withoutEmptyFolders(Zip, await deck.write({ outputType: "arraybuffer" }));
}

// A .pptx is a zip folder, like a Word file. The library leaves entries for the
// folders themselves in it, and some online viewers won't open a file that has
// them. This copies everything else into a clean zip.
async function withoutEmptyFolders(Zip, file) {
  const from = await Zip.loadAsync(file);
  const to = new Zip();
  for (const item of Object.values(from.files)) {
    if (!item.dir) to.file(item.name, await item.async("uint8array"), { createFolders: false });
  }
  return to.generateAsync({ type: "blob", compression: "DEFLATE" });
}

// ----------------------------------------------------------------------------
// addLayouts - the two looks a slide can have: the green cover, and the white
// inside slides. In PowerPoint these show up as layouts, with a real title box.
// ----------------------------------------------------------------------------
function addLayouts(deck) {
  const draftLine = (color) => ({ text: { text: "Draft for a person to review", options: { x: 0.7, y: 6.9, w: 8, h: 0.3, margin: 0, fontSize: 12, color } } });
  const titleBox = (options) => ({ placeholder: { options: { name: "title", type: "title", x: 0.7, w: 11.9, margin: 0, bold: true, align: "left", ...options }, text: "" } });

  deck.defineSlideMaster({
    title: "COVER",
    background: { color: GREEN },
    objects: [titleBox({ y: 1, h: 2, fontSize: 44, color: WHITE, valign: "bottom" }), draftLine(WHITE)],
  });
  deck.defineSlideMaster({
    title: "INSIDE",
    background: { color: WHITE },
    objects: [titleBox({ y: 0.5, h: 0.9, fontSize: 34, color: GREEN, valign: "middle" }), draftLine(QUIET)],
    slideNumber: { x: 12.1, y: 6.9, w: 0.5, h: 0.3, fontSize: 12, color: QUIET },
  });
}

// ----------------------------------------------------------------------------
// addFact - one fact, with its name in small letters above it
// ----------------------------------------------------------------------------
function addFact(slide, facts, id, { x, y, w, h, size, color = INK, nameColor = QUIET, bold = false }) {
  slide.addText(factCalled[id].name, { x, y, w, h: 0.35, margin: 0, fontSize: 14, color: nameColor });

  const value = facts[id]?.value;
  // Long sentences get smaller letters so that they stay inside their box
  const fontSize = value?.length > 260 ? 13 : value?.length > 140 ? 16 : size;
  if (value) slide.addText(value, { x, y: y + 0.38, w, h, margin: 0, valign: "top", fontSize, color, bold });
  else slide.addText("Missing", { x, y: y + 0.42, w: 1.4, h: 0.45, align: "center", fontSize: 16, ...GAP });
}

// --- The cover: the title is already there, so add the owner and the decision
function drawCover(slide, facts) {
  addFact(slide, facts, "owner", { x: 0.7, y: 3.4, w: 11.9, h: 0.6, size: 20, color: WHITE, nameColor: WHITE });
  addFact(slide, facts, "decision", { x: 0.7, y: 4.7, w: 11.9, h: 1.5, size: 20, color: WHITE, nameColor: WHITE });
}

// --- Most slides: short values side by side in large type, sentences in rows
function drawFacts(slide, facts, ids, sentencesFirst) {
  const sentences = ids.filter((id) => factCalled[id].type === "text");
  const values = ids.filter((id) => factCalled[id].type !== "text");

  const sentencesTop = sentencesFirst ? 1.8 : 3.4;
  const valuesTop = sentencesFirst ? 4.2 : 1.8;
  const rowHeight = (sentencesFirst ? 2.2 : 3.3) / sentences.length;
  const columnWidth = 11.9 / values.length;

  sentences.forEach((id, i) => addFact(slide, facts, id, { x: 0.7, y: sentencesTop + i * rowHeight, w: 11.9, h: rowHeight - 0.5, size: 20 }));
  values.forEach((id, i) => addFact(slide, facts, id, { x: 0.7 + i * columnWidth, y: valuesTop, w: columnWidth - 0.3, h: 0.9, size: 34, bold: true }));
}

// --- The cost slide: a real chart, which can be edited in PowerPoint
function drawCosts(deck, slide, facts, ids) {
  const lines = ids.filter((id) => id !== "total");
  const known = lines.filter((id) => amountOf(facts[id]) !== null);
  const unknown = lines.filter((id) => !known.includes(id));

  if (known.length) {
    slide.addChart(deck.ChartType.bar, [{ name: "Cost", labels: known.map((id) => factCalled[id].name), values: known.map((id) => amountOf(facts[id])) }], {
      x: 0.5, y: 1.6, w: 8, h: 5, barDir: "bar", barGapWidthPct: 60, chartColors: [CORAL], altText: "Bar chart of the cost lines",
      catAxisOrientation: "maxMin", catAxisLabelFontSize: 16, catAxisLabelColor: INK, // the first cost goes on top
      valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" },
      showValue: true, dataLabelFormatCode: "$#,##0", dataLabelPosition: "outEnd", dataLabelFontSize: 16, dataLabelColor: INK,
    });
  }
  addFact(slide, facts, "total", { x: 9, y: 1.9, w: 3.8, h: 0.9, size: 38, bold: true });
  unknown.forEach((id, i) => addFact(slide, facts, id, { x: 9, y: 3.3 + i * 0.95, w: 3.8, h: 0.45, size: 16 }));
}

// ----------------------------------------------------------------------------
// notesFor - the speaker notes: where each fact on the slide came from
// ----------------------------------------------------------------------------
function notesFor(ids, facts, gaps) {
  const lines = ids.map((id) => {
    const { name } = factCalled[id];
    if (facts[id]) return `${name}: ${facts[id].value}. From the line: "${facts[id].quote}"`;
    const gap = gaps.find((g) => g.id === id);
    return `${name}: missing. ${PLACES[gap.place]}. ${gap.why}`;
  });
  return ["Where each fact came from", ...lines].join("\n");
}
