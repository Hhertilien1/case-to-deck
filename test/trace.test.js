// ============================================================================
// trace.test.js - DOES THE TRACE NAME THE RIGHT PLACE?
//
// Each test loses a fact on purpose, in a different place.
// Run every test with: npm test
// ============================================================================

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readWithRules } from "../src/case-to-deck/rules-reader.js";
import { SLIDES } from "../src/case-to-deck/slides.js";
import { traceMissing } from "../src/case-to-deck/trace.js";

const open = (name) => readFileSync(new URL(`../cases/${name}.txt`, import.meta.url), "utf8");

test("nothing is missing, so there is nothing to trace", () => {
  for (const name of ["coating", "records", "calibration"]) assert.deepEqual(traceMissing(readWithRules(open(name)), open(name)), []);
});

test("lost in the case: kitting mentions the savings but gives no amount", () => {
  const gaps = traceMissing(readWithRules(open("kitting")), open("kitting"));
  assert.deepEqual(gaps.map((g) => [g.id, g.place]), [["savings", "case"], ["payback", "case"]]);
  assert.equal(gaps[0].quote, "Annual savings: To be confirmed by Finance");
});

test("lost in the case: the fact is never mentioned", () => {
  const [gap] = traceMissing(readWithRules("Owner: Sam"), "Owner: Sam").filter((g) => g.id === "savings");
  assert.equal(gap.place, "case");
  assert.equal(gap.quote, null);
});

test("lost in the reading: the simple reader can't follow full sentences", () => {
  const gaps = traceMissing(readWithRules(open("torque")), open("torque"));
  assert.equal(gaps.length, 15);
  assert.ok(gaps.every((g) => g.place === "reading"), JSON.stringify(gaps.filter((g) => g.place !== "reading")));
});

test("lost in the template: the fact was found but has no slide", () => {
  const withoutTraining = SLIDES.map((slide) => ({ ...slide, facts: slide.facts.filter((id) => id !== "training") }));
  const gaps = traceMissing(readWithRules(open("coating")), open("coating"), withoutTraining);
  assert.deepEqual(gaps.map((g) => [g.id, g.place]), [["training", "template"]]);
});
