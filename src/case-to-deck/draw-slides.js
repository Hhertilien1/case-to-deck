// ============================================================================
// draw-slides.js - WHERE EVERYTHING SITS ON EACH SLIDE
//
// What this file is for:
//   It turns the checked facts into a list of boxes, words and bars for each
//   slide. The page and the PowerPoint file both draw from this same list, so
//   they always match.
//
// Where the words come from:
//   Everything is either a fact from the business case or arithmetic done here
//   by plain code. Anything worked out is labeled "calculated". Nothing on a
//   slide is made up by the AI to fill space.
//
// Positions are in inches, on a slide that is 13.33 wide and 7.5 tall:
//   x  from the left    y  from the top    w  width    h  height
// ============================================================================

import { amountOf, asMoney, listChecks, monthsOf } from "./check-sums.js";
import { FACTS } from "./facts.js";
import { SLIDES } from "./slides.js";

const INK = "10201D", QUIET = "4C5C58", WHITE = "FFFFFF";
const BAD = { color: "8F2413", fill: "FFD9D2" }; // for anything missing or wrong
const LEFT = 0.8, TOP = 1.55, WIDTH = 11.8, BOTTOM = 6.7; // the space inside a slide

const factCalled = Object.fromEntries(FACTS.map((fact) => [fact.id, fact]));

// ----------------------------------------------------------------------------
// drawSlides - the one function the page and the PowerPoint maker use
//
// Goes in:   facts, gaps and warnings, from the reader and the checks
//            theme, one of the THEMES in slides.js
// Comes out: one entry per slide: { id, title, facts, items, math }
//              items  the things to draw, in order. See the helpers below.
//              math   how each calculated number was worked out, for the notes
// ----------------------------------------------------------------------------
export function drawSlides({ facts, gaps, warnings, theme }) {
  const draw = { cover: drawCover, why: drawWhy, cost: drawCost, payoff: drawPayoff, plan: drawPlan, last: drawLast };

  return SLIDES
    .filter((slide) => (slide.needs ?? []).every((id) => amountOf(facts[id]) !== null))
    .map((slide) => {
      const pad = new Pad(facts, gaps, theme, slide.facts);
      draw[slide.id](pad, { facts, gaps, warnings });
      return { ...slide, title: slide.title || (facts.title?.value ?? "Draft review"), items: pad.items, math: pad.math };
    });
}

// ----------------------------------------------------------------------------
// Pad - a blank slide to draw on, with a few tools
// ----------------------------------------------------------------------------
class Pad {
  constructor(facts, gaps, theme, allowed) {
    Object.assign(this, { facts, gaps, theme, allowed, items: [], math: [] });
  }

  // A plain colored box. Pass round: true for a circle.
  box(x, y, w, h, fill, round = false) {
    this.items.push({ kind: "box", x, y, w, h, fill, round });
  }

  // Words. "size" is the largest they may be. They shrink if they don't fit.
  // "fact" is set when the words are a fact, so the page can make them clickable.
  text(text, x, y, w, h, { size, color = INK, bold = false, middle = false, center = false, fill, fact } = {}) {
    this.items.push({ kind: "text", text, x, y, w, h, size: sizeThatFits(text, w, h, size), color, bold, middle, center, fill, fact });
  }

  // A bar chart. Each row has a name, an amount, a color, and maybe a fact.
  bars(x, y, w, h, rows) {
    this.items.push({ kind: "bars", x, y, w, h, rows });
  }

  // The value of a fact, or a clear "Missing" where it should have been
  value(id, x, y, w, h, style) {
    const found = this.facts[id]?.value;
    // A fact taken from the middle of a sentence still starts with a capital
    if (found) this.text(found[0].toUpperCase() + found.slice(1), x, y, w, h, { ...style, fact: id });
    else this.text("Missing", x, y, 1.5, 0.45, { size: 16, bold: true, middle: true, center: true, ...BAD, fact: id });
  }

  // A box with a name, a value and maybe a small line underneath
  //   id         a fact from the business case, or null for a calculated value
  //   strong     true for the dark version
  card(x, y, w, h, { id = null, name = factCalled[id]?.name, value, size = 32, small, strong = false }) {
    if (id && !this.allowed.includes(id)) return; // this slide has no place for it
    const words = strong ? WHITE : INK;

    // If it's missing but the business case mentions it, show what it does say
    const gap = this.gaps.find((g) => g.id === id);
    const says = gap?.place === "case" && gap.quote?.replace(/^[^:]*:\s*/, ""); // without the label
    if (says && says.length < 60) small = `\u201c${says}\u201d`;

    this.box(x, y, w, h, strong ? this.theme.dark : this.theme.soft);
    this.box(x, y, 0.09, h, this.theme.accent);
    this.text(id ? name : `${name} (calculated)`, x + 0.35, y + 0.16, w - 0.6, 0.32, { size: 15, color: strong ? WHITE : QUIET });

    const room = h - 0.65 - (small ? 0.42 : 0.12);
    const style = { size, bold: size >= 24, color: words };
    if (id) this.value(id, x + 0.35, y + 0.55, w - 0.6, room, style);
    else this.text(value, x + 0.35, y + 0.55, w - 0.6, room, style);
    if (small) this.text(small, x + 0.35, y + h - 0.46, w - 0.6, 0.32, { size: 14, color: strong ? WHITE : QUIET });
  }
}

// ----------------------------------------------------------------------------
// sizeThatFits - the biggest letters that still fit the box
//
// A letter is a bit more than half as wide as it is tall, on average. So this
// counts how many letters fit on a line, then how many lines fit in the box.
// 72 is the number of points in an inch. Letters are measured in points.
// ----------------------------------------------------------------------------
export function sizeThatFits(text, w, h, biggest, smallest = 9) {
  for (let size = biggest; size > smallest; size--) {
    const lettersPerLine = Math.floor((w * 72) / (size * 0.56));
    if (linesNeeded(text, lettersPerLine) * size * 1.25 <= h * 72 + 1) return size;
  }
  return smallest;
}

// Puts words on lines one at a time, the way a page does
function linesNeeded(text, lettersPerLine) {
  let lines = 1;
  let used = 0;
  for (const word of text.split(/\s+/)) {
    if (used && used + 1 + word.length > lettersPerLine) { lines += 1; used = 0; }
    used += word.length + (used ? 1 : 0);
    if (used > lettersPerLine) return Infinity; // a single word is too wide
  }
  return lines;
}

// ============================================================================
// THE SLIDES
// ============================================================================

// --- Cover: the ask on the left, the four main numbers on the right ---------
function drawCover(pad) {
  const { accent, soft } = pad.theme;
  pad.box(0.8, 0.95, 1.1, 0.1, accent);
  // The title itself is added by whoever draws the slide, at y 1.2 to 3.4

  pad.text("Owner", 0.8, 3.65, 6.6, 0.32, { size: 15, color: soft });
  pad.value("owner", 0.8, 3.98, 6.6, 0.5, { size: 20, color: WHITE });
  pad.text("Decision requested", 0.8, 4.75, 6.6, 0.32, { size: 15, color: soft });
  pad.value("decision", 0.8, 5.08, 6.6, 1.5, { size: 24, color: WHITE, bold: true });

  // The white panel down the right side
  pad.box(8, 0, 5.34, 7.5, WHITE);
  pad.box(8, 0, 0.1, 7.5, accent);
  ["total", "savings", "payback", "hours"].forEach((id, i) => {
    const y = 0.65 + i * 1.6;
    pad.text(factCalled[id].name, 8.7, y, 4.2, 0.32, { size: 15, color: QUIET });
    pad.value(id, 8.7, y + 0.36, 4.2, 0.75, { size: 38, bold: true, color: pad.theme.dark });
    if (i < 3) pad.box(8.7, y + 1.32, 4, 0.02, soft);
  });
}

// --- The problem and the return ----------------------------------------------
function drawWhy(pad, { facts }) {
  const height = BOTTOM - TOP;
  pad.box(LEFT, TOP, 6.6, height, pad.theme.dark);
  pad.box(LEFT, TOP, 6.6, 0.1, pad.theme.accent);
  pad.text("The problem today", LEFT + 0.45, TOP + 0.45, 5.7, 0.35, { size: 16, color: pad.theme.soft });
  pad.value("problem", LEFT + 0.45, TOP + 0.95, 5.7, height - 1.35, { size: 34, color: WHITE, bold: true });

  // Under each number, the same thing for a different stretch of time
  const savings = amountOf(facts.savings);
  const hours = facts.hours?.value.match(/^([\d,]+)\s*hours$/i);
  const hoursAYear = hours && Number(hours[1].replace(/,/g, "")) * 12;
  const small = {
    savings: savings && `About ${asMoney(savings / 12)} a month (calculated)`,
    hours: hoursAYear && `${hoursAYear.toLocaleString("en-US")} hours a year (calculated)`,
  };
  if (savings) pad.math.push(`Savings a month: ${facts.savings.value} / 12`);
  if (hoursAYear) pad.math.push(`Hours a year: ${facts.hours.value} x 12`);

  const each = (height - 0.4) / 3;
  ["savings", "payback", "hours"].forEach((id, i) => {
    pad.card(LEFT + 6.8, TOP + i * (each + 0.2), WIDTH - 6.8, each, { id, size: 36, small: small[id] });
  });
}

// --- What it costs -------------------------------------------------------------
function drawCost(pad, { facts }) {
  const lines = ["equipment", "labor", "training", "contingency"].filter((id) => pad.allowed.includes(id));
  const known = lines.filter((id) => amountOf(facts[id]) !== null);
  const unknown = lines.filter((id) => !known.includes(id));
  const sum = known.reduce((soFar, id) => soFar + amountOf(facts[id]), 0);
  const share = (id) => Math.round((amountOf(facts[id]) / sum) * 100);
  const showShare = unknown.length === 0 && sum > 0; // shares would be wrong with a line missing

  // Left: one bar per cost, then a box for each one that's missing
  const height = BOTTOM - TOP;
  const barsHeight = (height * known.length) / lines.length;
  if (known.length) {
    pad.bars(LEFT, TOP, 7.4, barsHeight, known.map((id, i) => ({
      name: showShare ? `${factCalled[id].name} (${share(id)}%)` : factCalled[id].name,
      amount: amountOf(facts[id]),
      text: facts[id].value,
      color: i === 0 ? pad.theme.accent : pad.theme.dark,
      fact: id,
    })));
  }
  const each = height / lines.length;
  unknown.forEach((id, i) => pad.card(LEFT, TOP + barsHeight + i * each, 7.2, each - 0.15, { id }));

  // Right: the total, the biggest cost, and the sum
  const x = LEFT + 7.7, w = WIDTH - 7.7, third = (height - 0.4) / 3;
  pad.card(x, TOP, w, third, { id: "total", size: 38, strong: true });
  if (showShare) {
    const biggest = known.reduce((a, b) => (amountOf(facts[b]) > amountOf(facts[a]) ? b : a));
    pad.card(x, TOP + third + 0.2, w, third, { name: "Biggest cost", value: factCalled[biggest].name, size: 26, small: `${share(biggest)}% of the four cost lines` });
    pad.math.push(`Percentages: each cost line / ${asMoney(sum)}`);
  } else {
    pad.card(x, TOP + third + 0.2, w, third, { name: "Costs still to find", value: String(unknown.length), size: 34, small: `out of ${lines.length} cost lines` });
  }
  const total = amountOf(facts.total);
  const agrees = total !== null && Math.abs(sum - total) < 1;
  pad.card(x, TOP + 2 * (third + 0.2), w, third, {
    name: "Sum of the cost lines",
    value: known.length ? asMoney(sum) : "Nothing yet",
    size: 34,
    small: unknown.length || total === null ? "Can't be compared with the total yet" : agrees ? "This matches the total" : "This doesn't match the total",
  });
  pad.math.push(`Sum of the cost lines: ${known.map((id) => facts[id].value).join(" + ") || "none found"}`);
}

// --- When it pays for itself: the cost next to three years of savings -------------
function drawPayoff(pad, { facts }) {
  const total = amountOf(facts.total), savings = amountOf(facts.savings);
  const height = BOTTOM - TOP;
  pad.bars(LEFT, TOP, 7.4, height - 0.75, [
    { name: "Total investment", amount: total, text: facts.total.value, color: pad.theme.accent, fact: "total" },
    ...[1, 2, 3].map((years) => ({
      name: `Saved after ${years} year${years > 1 ? "s" : ""}`,
      amount: savings * years,
      text: asMoney(savings * years),
      color: pad.theme.dark,
    })),
  ]);
  pad.text("The savings bars are calculated. They assume the same savings every year, starting when the project is finished.", LEFT, BOTTOM - 0.6, 7.2, 0.6, { size: 14, color: QUIET });

  const x = LEFT + 7.7, w = WIDTH - 7.7, third = (height - 0.4) / 3;
  const left = savings * 3 - total;
  pad.card(x, TOP, w, third, { id: "payback", size: 36, strong: true });
  pad.card(x, TOP + third + 0.2, w, third, { id: "savings", size: 34 });
  pad.card(x, TOP + 2 * (third + 0.2), w, third, {
    name: left >= 0 ? "Ahead after 3 years" : "Still to recover after 3 years",
    value: asMoney(Math.abs(left)),
    size: 34,
    small: "Savings minus the investment",
  });
  pad.math.push(`Saved after 2 and 3 years: ${facts.savings.value} x 2, ${facts.savings.value} x 3`, `After 3 years: ${asMoney(savings * 3)} - ${facts.total.value}`);
}

// --- Schedule and risk: a timeline on top, the risk and the answer below ----------
function drawPlan(pad, { facts }) {
  const { dark, accent, soft } = pad.theme;
  const start = dayOf(facts.start), finish = dayOf(facts.finish), payback = monthsOf(facts.payback);

  const stops = [{ name: "Start date", id: "start" }, { name: "Completion date", id: "finish" }];
  const between = []; // the words on the line between two stops
  if (start && finish && finish > start) {
    const weeks = Math.max(1, Math.round((finish - start) / (7 * 24 * 60 * 60 * 1000)));
    between[0] = `About ${weeks} week${weeks > 1 ? "s" : ""} (calculated)`;
    pad.math.push(`Weeks: from ${facts.start.value} to ${facts.finish.value}`);
  }
  if (finish && payback) {
    // Count the payback months from the day it's finished
    const day = new Date(finish.getFullYear(), finish.getMonth() + Math.round(payback), 1);
    stops.push({ name: "Paid back by about (calculated)", value: day.toLocaleDateString("en-US", { month: "long", year: "numeric" }) });
    between[1] = `${facts.payback.value} to pay back`;
    pad.math.push(`Paid back: ${facts.finish.value} plus ${facts.payback.value}, with savings starting at completion`);
  }

  const column = WIDTH / stops.length;
  pad.box(LEFT + 0.15, 2.18, WIDTH - column + 0.05, 0.06, dark); // the line
  stops.forEach((stop, i) => {
    const x = LEFT + i * column;
    pad.box(x, 2.03, 0.36, 0.36, i === stops.length - 1 ? accent : dark, true);
    if (between[i]) pad.text(between[i], x + 0.6, 1.72, column - 0.7, 0.32, { size: 14, color: QUIET });
    pad.text(stop.name, x, 2.55, column - 0.3, 0.32, { size: 15, color: QUIET });
    const style = { size: 28, bold: true, color: dark };
    if (stop.id) pad.value(stop.id, x, 2.9, column - 0.3, 0.6, style);
    else pad.text(stop.value, x, 2.9, column - 0.3, 0.6, style);
  });

  const half = (WIDTH - 0.3) / 2;
  const cards = [["risk", "What could go wrong", accent], ["mitigation", "What we'll do about it", dark]];
  cards.forEach(([id, heading, color], i) => {
    const x = LEFT + i * (half + 0.3);
    pad.box(x, 3.95, half, BOTTOM - 3.95, soft);
    pad.box(x, 3.95, half, 0.1, color);
    pad.text(heading, x + 0.35, 4.25, half - 0.7, 0.35, { size: 16, color: QUIET });
    pad.value(id, x + 0.35, 4.7, half - 0.7, BOTTOM - 4.9, { size: 28, bold: true });
  });
}

// --- Before the review: what's still open, and what was checked --------------------
function drawLast(pad, { facts, gaps, warnings }) {
  const isLong = gaps.length > 6; // a long list needs short lines
  const open = [
    ...warnings.map((w) => ({ text: `${w.title}. ${w.text}`, wrong: true })),
    ...gaps.map((g) => ({ text: isLong ? `Find the ${g.name.toLowerCase()}` : `${g.name}: ${g.why}`, wrong: true })),
    { text: isLong ? "Read each fact yourself" : "Read each fact against the business case. The check shows it's in there, not that it's the right one." },
    { text: isLong ? "Ask what has changed" : "Ask the owner if anything has changed since the business case was written." },
    ...(isLong ? [] : [{ text: "Look over the numbers marked \u201ccalculated\u201d. They come from simple arithmetic, not from the business case." }]),
  ];
  const height = BOTTOM - TOP;
  // More than 8 rows would get too thin, so a long list goes in two columns
  const columns = open.length > 8 ? 2 : 1;
  const perColumn = Math.ceil(open.length / columns);
  const columnWidth = 7.3 / columns;
  const row = Math.min(1.75, height / perColumn);
  // Every row gets the same size letters, set by the row that needs the smallest
  const size = Math.min(...open.map(({ text }) => sizeThatFits(text, columnWidth - 0.6, row - 0.2, 20)));
  open.forEach(({ text, wrong }, i) => {
    const x = LEFT + Math.floor(i / perColumn) * columnWidth;
    const y = TOP + (i % perColumn) * row;
    pad.box(x, y, columnWidth - 0.15, row - 0.12, pad.theme.soft);
    pad.box(x, y, 0.09, row - 0.12, wrong ? pad.theme.accent : pad.theme.dark);
    pad.text(text, x + 0.3, y + 0.04, columnWidth - 0.6, row - 0.2, { size, middle: true });
  });

  // Right: how the checks went
  const x = LEFT + 7.5, w = WIDTH - 7.5;
  pad.box(x, TOP, w, height, pad.theme.dark);
  pad.text("Checked by plain code", x + 0.35, TOP + 0.3, w - 0.7, 0.4, { size: 18, bold: true, color: WHITE });
  const found = FACTS.filter((fact) => facts[fact.id]).length;
  const checks = [{ name: "Facts found in the business case", result: `${found} of ${FACTS.length}` }, ...listChecks(facts)];
  const each = (height - 1) / checks.length;
  checks.forEach(({ name, result }, i) => {
    const y = TOP + 0.9 + i * each;
    pad.text(name, x + 0.35, y, w - 0.7, 0.32, { size: 14, color: pad.theme.soft });
    if (result === "No") pad.text("No", x + 0.35, y + 0.36, 0.8, 0.42, { size: 18, bold: true, middle: true, center: true, ...BAD });
    else pad.text(result, x + 0.35, y + 0.32, w - 0.7, 0.5, { size: 24, bold: true, color: WHITE });
  });
}

// "April 12, 2027" becomes a date that code can count with. Something like
// "Q3 2027" can't be turned into one day, so it becomes null.
function dayOf(fact) {
  const day = new Date(fact?.value ?? "");
  return Number.isNaN(day.getTime()) ? null : day;
}
