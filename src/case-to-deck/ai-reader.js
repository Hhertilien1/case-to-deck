// ============================================================================
// ai-reader.js - THE AI READER, AND THE CHECK ON WHAT IT FOUND
//
// What this file is for:
//   It reads business cases written in full sentences, which the simple reader
//   can't do. Then plain code checks each answer before it reaches a slide.
//
// It gives back the same kind of answer as rules-reader.js, so the slides don't
// need to know which reader was used.
// ============================================================================

import { FACTS, VALUE_PATTERNS } from "./facts.js";
import { buildCaseMessage } from "./instructions.js";
import { isBackedBy } from "../shared/source-check.js";

// ----------------------------------------------------------------------------
// readWithAI - ask, then check
//
// Goes in:   caseText, the whole business case
//            ask, a function that sends a message to an AI and returns its answer
// Comes out: facts, one entry per fact: { value, quote }, or null if not found
//            heldBack, what the AI said that didn't pass the check
// ----------------------------------------------------------------------------
export async function readWithAI(caseText, ask) {
  const answer = await ask(buildCaseMessage(caseText));

  // If none of our facts are in the answer, it isn't what we asked for. Stop,
  // because showing 16 blanks would look like the case was empty.
  if (!answer || typeof answer !== "object" || !FACTS.some((fact) => fact.id in answer)) {
    throw new Error("The AI's answer wasn't in the shape we asked for. Try again.");
  }

  const facts = {};
  const heldBack = [];
  for (const fact of FACTS) {
    const said = answer[fact.id];
    facts[fact.id] = null;
    if (!said?.value) continue; // the AI says it isn't there

    const problem = findProblem(fact, said, caseText);
    if (problem) heldBack.push(`${fact.name}, "${said.value}": ${problem}`);
    else facts[fact.id] = { value: String(said.value).trim(), quote: String(said.quote).trim() };
  }
  return { facts, heldBack };
}

// ----------------------------------------------------------------------------
// findProblem - three questions every answer has to pass
//
// Comes out: what is wrong, in plain words, or null when nothing is
// ----------------------------------------------------------------------------
function findProblem(fact, { value, quote }, caseText) {
  // 1. Is the quote really in the business case?
  if (!isBackedBy(quote, caseText)) return "the line it quoted isn't in the business case.";

  // 2. Is the value really in the quote?
  if (!isBackedBy(value, quote, 1) || isCutShort(value, quote)) return "it isn't in the line it quoted.";

  // 3. Is it the right kind of thing? A cost has to be an amount of money.
  if (!VALUE_PATTERNS[fact.type].test(value)) return "it isn't the right kind of value.";
  return null;
}

// "$6,000" is inside "$6,000,000", and "$1.2" is inside "$1.2 million", but they
// are very different amounts. So a number only counts if it stands on its own
// at least once: no digits touching either end, and no "million" after it.
function isCutShort(value, quote) {
  const number = String(value).trim();
  if (!/\d/.test(number)) return false; // no number in it, so nothing to cut

  const exact = number.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // read . and $ as ordinary characters
  const after = /\d$/.test(number) ? "(?![.,]?\\d|\\s?(?:k|m|thousand|million|billion)\\b)" : "";
  return !new RegExp("(?<!\\d[.,]?)" + exact + after, "i").test(String(quote).replace(/\s+/g, " "));
}
