// ============================================================================
// draw-slides.test.js - ARE THE SLIDES TRUE, AND DOES EVERYTHING FIT?
//
// Run every test with: npm test
// ============================================================================

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkSums } from "../src/case-to-deck/check-sums.js";
import { drawSlides } from "../src/case-to-deck/draw-slides.js";
import { readWithRules } from "../src/case-to-deck/rules-reader.js";
import { THEMES } from "../src/case-to-deck/slides.js";
import { traceMissing } from "../src/case-to-deck/trace.js";

// Draws the slides for some text, using the simple reader
function draw(caseText) {
  const facts = readWithRules(caseText);
  return drawSlides({ facts, gaps: traceMissing(facts, caseText), warnings: checkSums(facts), theme: THEMES.green });
}
const open = (name) => readFileSync(new URL(`../cases/${name}.txt`, import.meta.url), "utf8");
const wordsOn = (slide) => slide.items.flatMap((item) => (item.kind === "bars" ? item.rows.flatMap((row) => [row.name, row.text]) : item.text ?? [])).join(" | ");

test("a full case gets six slides, with the right calculated numbers", () => {
  const slides = draw(open("coating"));
  assert.deepEqual(slides.map((s) => s.id), ["cover", "why", "cost", "payoff", "plan", "last"]);
  const all = slides.map(wordsOn).join(" | ");
  assert.match(all, /\$8,500 a month/);        // 102,000 / 12
  assert.match(all, /2,160 hours a year/);     // 180 x 12
  assert.match(all, /Equipment \(71%\)/);      // 96,000 / 136,000
  assert.match(all, /\$306,000/);              // 102,000 x 3
  assert.match(all, /\$170,000/);              // 306,000 - 136,000
  assert.match(all, /About 17 weeks/);         // March 1 to June 25
  assert.match(all, /October 2028/);           // June 2027 plus 16 months
});

test("with no savings, nothing is calculated from them", () => {
  const slides = draw(open("kitting"));
  assert.ok(!slides.some((s) => s.id === "payoff"));
  const all = slides.map(wordsOn).join(" | ");
  assert.doesNotMatch(all, /a month \(calculated\)|Paid back/);
  assert.match(all, /To be confirmed by Finance/);
});

test("a wrong total is called out on the slides", () => {
  const slides = draw(open("calibration"));
  assert.match(wordsOn(slides.find((s) => s.id === "cost")), /This doesn't match the total/);
  assert.match(wordsOn(slides.at(-1)), /The costs don't add up/);
});

test("everything stays inside the slide, even with long answers", () => {
  const long = open("coating").replace(/^Problem: .*/m, "Problem: " + "The inspectors check every board by hand and it takes a long time. ".repeat(12));
  for (const text of [long, open("kitting"), open("torque")]) {
    for (const slide of draw(text)) {
      for (const item of slide.items) {
        assert.ok(item.x >= 0 && item.y >= 0 && item.x + item.w <= 13.35 && item.y + item.h <= 7.51, `${slide.id}: ${JSON.stringify(item)}`);
        if (item.kind === "text") assert.ok(item.size >= 11, `${slide.id} has tiny words: ${item.text}`);
      }
    }
  }
});
