// ============================================================================
// page.js - WHAT THE BUTTONS DO
//
// What this file is for:
//   It connects the page to the finder. It takes what the person typed, hands
//   it to the finder, and puts the answer on the page. None of the thinking
//   happens here.
// ============================================================================

import { connectToAI } from "../shared/ask-ai.js";
import { findOpportunities } from "../finder/finder.js";
import { PLAN_PARTS } from "../finder/read-answer.js";
import { VERDICTS, WHO_DOES_IT } from "../finder/instructions.js";
import { EXAMPLES } from "./examples.js";

// A short way to get something on the page by its id
const get = (id) => document.getElementById(id);

// What the page needs to remember
let ask = null;    // the connection to the AI, once there is one
let answer = null; // the answer being shown, if any

// The last line of every copied answer. It is also how the page notices when
// an old answer has been pasted into the task box by mistake.
const LAST_LINE = "Draft written by AI. A person should check it.";

// ----------------------------------------------------------------------------
// HELPERS
// ----------------------------------------------------------------------------

// Makes a new piece of the page, such as a list item, with text in it.
// textContent treats everything as plain words, so nothing typed by a person
// or written by the AI can run as code.
function make(tag, text = "", className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

// Shows a message under the buttons. Pass true for a problem.
function say(text, isProblem = false) {
  get("message").textContent = text;
  get("message").className = isProblem ? "problem" : "";
}

// Takes the answer off the page, so an old one never sits under a new task
function clearAnswer() {
  answer = null;
  get("result").hidden = true;
}

// ----------------------------------------------------------------------------
// showAnswer - put the checked answer on the page
// ----------------------------------------------------------------------------
function showAnswer() {
  // The verdict comes first
  get("verdict-title").textContent = VERDICTS[answer.verdict].label;
  get("verdict-reason").textContent = answer.reason;

  // Then one row for each step: the label, the step, why, and their words
  get("steps").replaceChildren(
    ...answer.steps.map((item) => {
      const details = make("div");
      details.append(make("b", item.step));
      if (item.why) details.append(make("span", item.why, "why"));
      details.append(make("q", item.quote));

      const row = make("li");
      row.append(make("span", WHO_DOES_IT[item.who].label, `label ${item.who}`), details);
      return row;
    })
  );

  // Questions about what they left out
  get("missing").replaceChildren(...answer.missing.map((question) => make("li", question)));
  get("missing-box").hidden = answer.missing.length === 0;

  // The plan, part by part. Empty parts are skipped.
  get("plan").replaceChildren(
    ...Object.entries(PLAN_PARTS)
      .filter(([part]) => answer.plan?.[part])
      .flatMap(([part, heading]) => [make("dt", heading), make("dd", answer.plan[part])])
  );
  get("plan-box").hidden = !answer.plan;

  // Anything the check removed
  get("held").replaceChildren(...answer.heldBack.map((note) => make("li", note)));
  get("held-box").hidden = answer.heldBack.length === 0;

  get("result").hidden = false;
  get("verdict-title").focus({ preventScroll: true });
  get("result").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

// ----------------------------------------------------------------------------
// answerAsText - the same answer as plain text, for the Copy button
// ----------------------------------------------------------------------------
function answerAsText() {
  const lines = [VERDICTS[answer.verdict].label, answer.reason, "", "WHO SHOULD DO EACH STEP"];
  for (const item of answer.steps) lines.push(`- ${item.step} (${WHO_DOES_IT[item.who].label})`);
  if (answer.missing.length) lines.push("", "STILL TO ANSWER", ...answer.missing.map((q) => `- ${q}`));
  if (answer.plan) {
    lines.push("", "FIRST PLAN");
    for (const [part, heading] of Object.entries(PLAN_PARTS)) {
      if (answer.plan[part]) lines.push(`${heading}: ${answer.plan[part]}`);
    }
  }
  lines.push("", LAST_LINE);
  return lines.join("\n");
}

// ----------------------------------------------------------------------------
// BUTTONS
// ----------------------------------------------------------------------------

// "Find where AI fits": the main button
get("find").addEventListener("click", async () => {
  const task = get("task").value;
  if (!task.trim()) {
    say("Describe a task first.", true);
    get("task").focus();
    return;
  }

  // An old answer in the box confuses the AI: it reads its own words as if the
  // person had written them.
  if (task.includes(LAST_LINE)) {
    say("The box has an old answer in it. Press Clear the box, then describe your task.", true);
    return;
  }

  clearAnswer();
  const controls = ["find", "clear", "task", "example"].map(get);
  controls.forEach((c) => (c.disabled = true)); // no double clicks while waiting
  say("Claude is reading your task. This takes a few seconds.");
  try {
    answer = await findOpportunities(task, ask);
    say("");
    showAnswer();
  } catch (problem) {
    say(problem.message, true);
  } finally {
    controls.forEach((c) => (c.disabled = false)); // runs whether it worked or not
  }
});

// "Clear the box": back to an empty page
get("clear").addEventListener("click", () => {
  get("task").value = "";
  get("example").value = "";
  clearAnswer();
  say("");
  get("task").focus();
});

// "Copy everything"
get("copy").addEventListener("click", async () => {
  const button = get("copy");
  try {
    await navigator.clipboard.writeText(answerAsText());
    button.textContent = "Copied";
  } catch {
    button.textContent = "Your browser blocked copying";
  }
  setTimeout(() => (button.textContent = "Copy everything"), 2000);
});

// Changing the task makes the old answer out of date, so take it away
get("task").addEventListener("input", clearAnswer);

// The examples menu
for (const example of EXAMPLES) {
  const option = make("option", example.name);
  option.value = example.file;
  get("example").append(option);
}
get("example").addEventListener("change", async () => {
  const file = get("example").value;
  if (!file) return;
  clearAnswer();
  try {
    const reply = await fetch(file); // open the file from the tasks/ folder
    if (!reply.ok) throw new Error();
    get("task").value = (await reply.text()).trim();
    say("");
  } catch {
    say("That example didn't load. You can type a task instead.", true);
  }
});

// ----------------------------------------------------------------------------
// START
// ----------------------------------------------------------------------------

// If the page is updated while it's open, keep what the person typed
window.claude?.hot?.snapshot?.(() => ({ task: get("task").value }));
window.claude?.hot?.ready?.((saved) => {
  if (saved?.task && !get("task").value) get("task").value = saved.task;
});

// Connect to the AI. The main button stays off until that is done.
get("find").disabled = true;
say("Connecting to Claude...");
ask = await connectToAI();
if (ask) {
  get("find").disabled = false;
  say("");
} else say("The AI only works on the hosted page. You can look around here, but not get an answer.", true);
