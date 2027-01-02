// ============================================================================
// read-answer.js - CHECK THE AI'S ANSWER BEFORE ANYONE SEES IT
//
// What this file is for:
//   The AI sends back an answer. This file goes through it piece by piece and
//   keeps only what it can stand behind. Anything it takes out is listed under
//   "heldBack", so the person knows something was removed and why.
//
// The rules, all done by plain code:
//   1. A step must quote the person's own words.
//   2. A number must be one the person gave.
//   3. A decision always goes to a person, even if the AI says otherwise.
//   4. "Just ask AI" never comes with a plan to build a tool.
// ============================================================================

import { isBackedBy, numbersNotInSource } from "../shared/source-check.js";
import { MOST_QUESTIONS, VERDICTS, WHO_DOES_IT } from "./instructions.js";

// Words that mean somebody is making a decision (rule 3)
const DECISION = /\b(decid|approv|authoriz|sign(s|ed|ing)? off)/i;

// The four parts of a plan, and the heading each one gets on the page
export const PLAN_PARTS = {
  name: "Tool",
  goes_in: "What goes in",
  comes_out: "What comes out",
  person_checks: "What a person still checks",
};

// ----------------------------------------------------------------------------
// readAnswer - turn the AI's raw answer into one that is safe to show
//
// Goes in:   answer, what the AI sent back
//            taskText, what the person wrote
// Comes out: { verdict, reason, steps, missing, plan, heldBack }
// ----------------------------------------------------------------------------
export function readAnswer(answer, taskText) {
  // If the answer isn't in the shape we asked for, stop. Showing half of a
  // broken answer would be worse than saying it didn't work.
  if (!answer || typeof answer !== "object" || !Array.isArray(answer.steps)) {
    throw new Error("The AI's answer wasn't in the shape we asked for. Try again.");
  }

  const heldBack = [];
  const clean = (value) => (typeof value === "string" ? value.trim() : "");

  // Lets a sentence through only if all its numbers came from the person.
  // If not, it writes down why and gives back nothing.
  const allow = (value, what) => {
    const text = clean(value);
    const strange = numbersNotInSource(text, taskText);
    if (strange.length === 0) return text;
    heldBack.push(`${what}: it used a number you didn't give (${strange.join(", ")}).`);
    return "";
  };

  // --- The steps -----------------------------------------------------------
  const steps = [];
  for (const raw of answer.steps) {
    const step = clean(raw?.step);
    const quote = clean(raw?.quote);
    if (!step) continue;

    // Rule 1: no matching words, no step
    if (!isBackedBy(quote, taskText)) {
      heldBack.push(`The step "${step}": it isn't in what you wrote.`);
      continue;
    }

    // Rule 2: no invented numbers
    if (!allow(step, `The step "${step}"`)) continue;

    // Rule 3: decisions stay with a person. An unknown label does too,
    // because that is the safer way to be wrong.
    let who = Object.hasOwn(WHO_DOES_IT, raw.who) ? raw.who : "person";
    let why = allow(raw.why, `The reason for "${step}"`);
    if (who !== "person" && DECISION.test(step)) {
      who = "person";
      why = "It's a decision, and those stay with a person";
    }

    steps.push({ step, who, why, quote });
  }

  // Every step was held back, so there is nothing worth showing.
  if (steps.length === 0) {
    throw new Error("The AI didn't find any steps it could back up with your words. Add more detail about what you do, then try again.");
  }

  // --- The verdict ---------------------------------------------------------
  const verdict = Object.hasOwn(VERDICTS, answer.verdict) ? answer.verdict : "unknown";
  const reason = allow(answer.reason, "The reason for the verdict");

  // --- What the person left out --------------------------------------------
  const missing = (Array.isArray(answer.missing) ? answer.missing : []).map(clean).filter(Boolean).slice(0, MOST_QUESTIONS);

  // --- The plan ------------------------------------------------------------
  let plan = null;
  if (verdict !== "ask" && answer.plan && typeof answer.plan === "object") { // rule 4
    plan = {};
    for (const [part, heading] of Object.entries(PLAN_PARTS)) {
      plan[part] = allow(answer.plan[part], `The plan's "${heading}"`);
    }
    // A plan with nothing left in it isn't a plan
    if (!Object.values(plan).some(Boolean)) plan = null;
  }

  return { verdict, reason, steps, missing, plan, heldBack };
}
