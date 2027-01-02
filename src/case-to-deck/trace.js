// ============================================================================
// trace.js - WHERE DID A MISSING FACT GET LOST?
//
// What this file is for:
//   A blank on a slide can have three causes, and each needs a different fix.
//   This file works out which one it was, for every fact that isn't showing.
//
//   the business case  ->  the reading  ->  the slide template
//   (never said it)        (missed it)      (has no place for it)
//
// How it can tell:
//   It searches the business case a second time, without AI and without using
//   the reader's answer. If the fact turns up there, the case isn't the problem.
// ============================================================================

import { FACTS, VALUE_PATTERNS } from "./facts.js";
import { SLIDES } from "./slides.js";

// The three places, in the order a fact passes through them
export const PLACES = {
  case: "Not in the business case",
  reading: "Lost in the reading",
  template: "No place on the slides",
};

// ----------------------------------------------------------------------------
// traceMissing - explain every gap
//
// Goes in:   facts, what the reader found
//            caseText, the whole business case
//            slides, the slide template (a test can hand in a different one)
// Comes out: one entry for each missing fact:
//              id, name    which fact
//              place       "case", "reading" or "template"
//              why         what happened and what to do, in plain words
//              quote       the line to look at, or null if there isn't one
// ----------------------------------------------------------------------------
export function traceMissing(facts, caseText, slides = SLIDES) {
  const shown = new Set(slides.flatMap((slide) => slide.facts));
  const gaps = [];

  for (const fact of FACTS) {
    const { id, name } = fact;

    if (facts[id]) {
      // It was found. The only way to lose it now is to have no slide for it.
      if (!shown.has(id)) {
        gaps.push({ id, name, place: "template", quote: facts[id].quote, why: "It was found, but no slide has a place for it. Add it in slides.js." });
      }
      continue;
    }

    const { line, hasValue } = lookAgain(fact, caseText);
    if (hasValue) {
      gaps.push({ id, name, place: "reading", quote: line, why: "This line seems to have it, but the reader didn't pick it up. Check the line yourself." });
    } else if (line) {
      gaps.push({ id, name, place: "case", quote: line, why: "It's mentioned, but no value is given. Ask the owner for it." });
    } else {
      gaps.push({ id, name, place: "case", quote: null, why: "No line uses a name we know for it. Ask the owner for it." });
    }
  }
  return gaps;
}

// ----------------------------------------------------------------------------
// lookAgain - a quick second search, separate from both readers
//
// It goes sentence by sentence. A sentence counts if it uses one of the fact's
// names and, after that or before it, has a value of the right type.
// ----------------------------------------------------------------------------
function lookAgain(fact, caseText) {
  let mention = null; // the first sentence that names the fact but has no value

  // Cut at the end of each line, and after . ! or ? when a capital comes next
  for (const sentence of caseText.split(/\n|(?<=[.!?])\s+(?=[A-Z])/)) {
    const name = fact.labels.map((label) => new RegExp(`\\b${label}\\b`, "i").exec(sentence)).find(Boolean);
    if (!name) continue;

    // For words, only what follows the name can be the value. An amount can
    // also come first, as in "$57,000 on equipment".
    const after = sentence.slice(name.index + name[0].length).replace(/^[\s:,.-]+/, "");
    const whereToLook = fact.type === "text" ? after : sentence;
    if (VALUE_PATTERNS[fact.type].test(whereToLook)) return { line: sentence.trim(), hasValue: true };
    mention ??= sentence.trim();
  }
  return { line: mention, hasValue: false };
}
