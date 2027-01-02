// ============================================================================
// check-sums.js - DO THE NUMBERS AGREE WITH EACH OTHER?
//
// What this file is for:
//   A number can be copied perfectly and still be wrong in the business case
//   itself. This file does the arithmetic and gives back a list of warnings.
//
//   There is no AI here. Adding up is exact work, so plain code does it. And it
//   never fixes a number. It can't know which one is wrong, so a person decides.
// ============================================================================

const COST_LINES = ["equipment", "labor", "training", "contingency"];

// ----------------------------------------------------------------------------
// checkSums - look for numbers that don't agree
//
// Goes in:   facts, what a reader found
// Comes out: a list of warnings, empty when nothing looks wrong. Each one has
//              title, a few words saying what is wrong
//              text, the details
//              facts, the ids of the facts it is about
// ----------------------------------------------------------------------------
export function checkSums(facts) {
  return CHECKS.map((check) => check.run(facts)).filter((result) => result !== FINE && result !== CANT_TELL);
}

// ----------------------------------------------------------------------------
// listChecks - every check and how it went, for the last slide
// ----------------------------------------------------------------------------
export function listChecks(facts) {
  return CHECKS.map(({ name, run }) => {
    const result = run(facts);
    if (result === CANT_TELL) return { name, result: "Not checked" }; // a fact it needs is missing
    return { name, result: result === FINE ? "Yes" : "No" };
  });
}

// What a check gives back when there is no warning
const FINE = "fine";
const CANT_TELL = "can't tell";

const CHECKS = [
  { name: "The costs add up to the total", run: checkTotal },
  { name: "The payback period fits the savings", run: checkPayback },
  { name: "It finishes after it starts", run: checkDates },
];

// --- Check 1: do the cost lines add up to the total? ------------------------
function checkTotal(facts) {
  const total = amountOf(facts.total);
  const lines = COST_LINES.map((id) => amountOf(facts[id]));

  // With a line missing, the sum would be too low for an innocent reason
  if (total === null || lines.includes(null)) return CANT_TELL;

  const sum = lines.reduce((soFar, line) => soFar + line, 0); // add them all up
  if (Math.abs(sum - total) < 1) return FINE;
  return {
    title: "The costs don't add up",
    text: `The four cost lines come to ${asMoney(sum)}, but the business case says ${facts.total.value}. That is ${asMoney(Math.abs(sum - total))} apart. Ask the owner which is right, or if there is another cost.`,
    facts: ["total", ...COST_LINES],
  };
}

// --- Check 2: does the payback period fit the cost and the savings? ----------
// Payback is how long the savings take to cover the cost:
//   cost / savings in a year x 12 = months
function checkPayback(facts) {
  const total = amountOf(facts.total);
  const savings = amountOf(facts.savings);
  const stated = monthsOf(facts.payback);
  if (total === null || !savings || stated === null) return CANT_TELL;

  const expected = (total / savings) * 12;
  if (Math.abs(expected - stated) <= 1) return FINE; // a month either way is just rounding
  return {
    title: "The payback period looks off",
    text: `${facts.total.value} paid back by ${facts.savings.value} a year takes about ${Math.round(expected)} months, but the business case says ${facts.payback.value}.`,
    facts: ["payback", "total", "savings"],
  };
}

// --- Check 3: does it finish after it starts? --------------------------------
function checkDates(facts) {
  const start = Date.parse(facts.start?.value);
  const finish = Date.parse(facts.finish?.value);
  // Date.parse gives NaN, "not a number", for something like "Q3 2027"
  if (Number.isNaN(start) || Number.isNaN(finish)) return CANT_TELL;
  if (finish >= start) return FINE;
  return {
    title: "The dates are out of order",
    text: `It would finish on ${facts.finish.value}, before it starts on ${facts.start.value}.`,
    facts: ["finish", "start"],
  };
}

// ----------------------------------------------------------------------------
// HELPERS - turn words into numbers that code can add
// ----------------------------------------------------------------------------

// "$49,500" becomes 49500, and "$1.2 million" becomes 1200000
export function amountOf(fact) {
  const parts = fact?.value.match(/\$\s?([\d,]+(?:\.\d+)?)\s?(k|m|thousand|million|billion)?\b/i);
  if (!parts) return null;
  const times = { k: 1e3, thousand: 1e3, m: 1e6, million: 1e6, billion: 1e9 }[parts[2]?.toLowerCase()] ?? 1;
  return Number(parts[1].replace(/,/g, "")) * times;
}

// "14 months" becomes 14, and "1.5 years" becomes 18. Anything less exact, such
// as "a few months", becomes null and isn't checked.
export function monthsOf(fact) {
  const parts = fact?.value.match(/^(\d+(?:\.\d+)?)\s*(month|year)s?$/i);
  if (!parts) return null;
  return Number(parts[1]) * (parts[2].toLowerCase() === "year" ? 12 : 1);
}

export function asMoney(number) {
  return "$" + Math.round(number).toLocaleString("en-US");
}
