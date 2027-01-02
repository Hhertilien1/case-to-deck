// ============================================================================
// source-check.js - IS THIS REALLY WHAT THE PERSON WROTE?
//
// What this file is for:
//   AI can sound sure and still be wrong. So nothing it says is trusted until
//   plain code has compared it with the person's original words. There is no
//   AI in this file, so it gives the same answer every time.
//
// What's inside:
//   isBackedBy        - are these words really in the original?
//   whereIs           - which part of the original are they?
//   numbersNotInSource - did the AI use a number the person never gave?
//
// What it can't do:
//   It proves the words are there. It doesn't prove the AI understood them.
//   A person still has to read the result.
// ============================================================================

// ----------------------------------------------------------------------------
// tidy - make two pieces of text fair to compare
//
// A curly quote and a straight one look different to a computer, and so do
// capitals and extra spaces. This evens them out first.
// ----------------------------------------------------------------------------
function tidy(text) {
  return String(text ?? "")
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")  // curly single quotes become straight
    .replace(/[\u201c\u201d]/g, '"')  // curly double quotes become straight
    .replace(/\s+/g, " ")             // any run of spaces becomes one space
    .trim();
}

// ----------------------------------------------------------------------------
// isBackedBy - are these words really in the original?
//
// Goes in:   quote, the words the AI says it copied
//            source, everything the person wrote
//            fewestWords, how many words it takes to count as proof
// Comes out: true or false
// ----------------------------------------------------------------------------
export function isBackedBy(quote, source, fewestWords = 2) {
  // Drop any punctuation the AI added at the ends, such as a full stop.
  const words = tidy(quote).replace(/^[\s"'.,;:]+|[\s"'.,;:]+$/g, "");

  // One word, such as "it", usually proves nothing, so the normal rule is two.
  // Sometimes one is enough: "weekly" does say how often something happens.
  if (!words || words.split(" ").length < fewestWords) return false;

  // The quote has to start and end at whole words. Otherwise "art report"
  // would count as being inside "part reports".
  const pattern = new RegExp("(?<![a-z0-9])" + escapeForSearch(words) + "(?![a-z0-9])");
  return pattern.test(tidy(source));
}

// Some characters, such as . and ?, mean something special in a search
// pattern. A backslash in front makes them ordinary again.
function escapeForSearch(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ----------------------------------------------------------------------------
// whereIs - which part of the original do these words come from?
//
// The page uses this to highlight a line. It has to search the original text,
// not the tidied one, or the highlight would land in the wrong place.
//
// Comes out: [start, end], counted in characters, or null if it isn't there
// ----------------------------------------------------------------------------
export function whereIs(quote, source) {
  const words = tidy(quote).split(" ").map(escapeForSearch).join("\\s+");
  if (!words) return null;
  const pattern = words.replace(/'/g, "['\u2018\u2019]").replace(/"/g, '["\u201c\u201d]');
  const match = new RegExp(pattern, "i").exec(source);
  return match ? [match.index, match.index + match[0].length] : null;
}

// ----------------------------------------------------------------------------
// numbersNotInSource - did the AI use a number the person never gave?
//
// "six of us" and "6 people" are the same number, so words are turned into
// digits before comparing.
//
// Goes in:   text, something the AI wrote
//            source, everything the person wrote
// Comes out: a list of the numbers that can't be found, empty when all is well
// ----------------------------------------------------------------------------
const NUMBER_WORDS = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11,
  twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, hundred: 100, thousand: 1000,
};

function numbersIn(text) {
  const digits = (tidy(text).match(/\d[\d,]*(\.\d+)?/g) ?? []).map((n) => Number(n.replace(/,/g, "")));
  const words = (tidy(text).match(/[a-z]+/g) ?? []).filter((w) => Object.hasOwn(NUMBER_WORDS, w)).map((w) => NUMBER_WORDS[w]);
  return [...digits, ...words];
}

export function numbersNotInSource(text, source) {
  const known = new Set(numbersIn(source));

  // "One" and "two" turn up in ordinary sentences ("in one place"), and "an
  // hour" is the same as 1 hour. They are too common to be a useful warning.
  known.add(1).add(2);

  return [...new Set(numbersIn(text))].filter((n) => !known.has(n));
}
