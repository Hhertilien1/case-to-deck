// ============================================================================
// rules-reader.js - THE SIMPLE READER (no AI)
//
// What this file is for:
//   It finds facts on lines written as "Label: value", like this one:
//       Total investment: $49,500
//
// What it cannot do:
//   It gets lost when a page is written in full sentences, such as
//   "We expect to spend $49,500 in total." That is the job of the AI reader.
// ============================================================================

import { FACTS, VALUE_PATTERNS } from "../facts.js";

// ----------------------------------------------------------------------------
// readWithRules - look for every fact in the page
//
// Goes in:   caseText, the whole page as one piece of text
// Comes out: one entry per fact, for example
//              total:   { value: "$49,500", quote: "Total investment: $49,500" }
//              savings: null      <- null means "not found"
//
// The quote is the line the value came from. It is kept so that a person can
// always see where a number came from.
// ----------------------------------------------------------------------------
export function readWithRules(caseText) {
  // Cut the page into lines. Windows and Mac end lines differently, and
  // \r?\n handles both.
  const lines = caseText.split(/\r?\n/);

  const found = {};
  for (const fact of FACTS) {
    found[fact.id] = findFact(fact, lines);
  }
  return found;
}

// ----------------------------------------------------------------------------
// findFact - look for one fact, line by line
// ----------------------------------------------------------------------------
function findFact(fact, lines) {
  for (const line of lines) {
    // Step 1: split the line at its first colon. No colon means no label.
    const colon = line.indexOf(":");
    if (colon === -1) continue; // "continue" skips to the next line

    const label = line.slice(0, colon).trim();      // the part before the colon
    const afterLabel = line.slice(colon + 1).trim(); // the part after it

    // Step 2: is this one of the labels we know for this fact?
    const isOurLabel = fact.labels.some(
      (known) => known.toLowerCase() === label.toLowerCase()
    );
    if (!isOurLabel) continue;

    // Step 3: is there a value of the right type? "To be confirmed by
    // Finance" has no dollar amount, so it does not count as savings.
    const match = afterLabel.match(VALUE_PATTERNS[fact.type]);
    if (match) {
      return { value: match[0], quote: line.trim() };
    }
  }

  // Nothing matched. Say so instead of guessing.
  return null;
}
