// ============================================================================
// case-to-deck.test.js - CASE TO DECK, TESTED WITH A PRETEND AI
//
// The pretend AI always gives the answer we hand it. That way these tests check
// our own code: does it stop a wrong answer, and does it spot bad arithmetic?
// How well the real AI reads has to be tried on the hosted page.
//
// Run every test with: npm test
// ============================================================================

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FACTS } from "../src/case-to-deck/facts.js";
import { readWithRules } from "../src/case-to-deck/rules-reader.js";
import { readWithAI } from "../src/case-to-deck/ai-reader.js";
import { checkSums, missingFacts } from "../src/case-to-deck/check-sums.js";

const open = (name) => readFileSync(new URL(`../cases/${name}.txt`, import.meta.url), "utf8");
const torque = open("torque");

// Gives one pretend answer to the checker and hands back what came out
async function check(id, value, quote, caseText = torque) {
  const { facts, heldBack } = await readWithAI(caseText, async () => ({ [id]: { value, quote } }));
  return { fact: facts[id], held: heldBack[0] };
}

// ---- The simple reader ------------------------------------------------------

test("the simple reader finds the expected number of facts in each case", () => {
  const expected = { coating: 16, kitting: 14, records: 16, calibration: 16, torque: 1 };
  for (const [name, count] of Object.entries(expected)) {
    assert.equal(Object.values(readWithRules(open(name))).filter(Boolean).length, count, name);
  }
});

test("the simple reader keeps the whole amount", () => {
  const facts = readWithRules("Equipment: $1.2 million\nPayback period: 1.5 years\nTraining: $4,000, paid in May");
  assert.equal(facts.equipment.value, "$1.2 million");
  assert.equal(facts.payback.value, "1.5 years");
  assert.equal(facts.training.value, "$4,000");
});

// ---- The check on the AI's answers -------------------------------------------

test("a right answer gets through, with its line", async () => {
  const { fact, held } = await check("equipment", "$57,000", "We expect to spend $57,000 on equipment.");
  assert.equal(fact.value, "$57,000");
  assert.equal(held, undefined);
});

test("a number that isn't in the case is held back", async () => {
  assert.match((await check("equipment", "$60,000", "We expect to spend $60,000 on equipment.")).held, /isn't in the business case/);
  assert.match((await check("equipment", "$60,000", "We expect to spend $57,000 on equipment.")).held, /isn't in the line/);
});

test("part of a bigger number is held back", async () => {
  const text = "The equipment costs $6,000,000 in total.";
  assert.match((await check("equipment", "$6,000", text, text)).held, /isn't in the line/);

  const short = "The equipment costs $1.2 million and pays back in 1.5 years.";
  assert.match((await check("equipment", "$1.2", short, short)).held, /isn't in the line/);
  assert.match((await check("payback", "5 years", short, short)).held, /isn't in the line/);
  assert.equal((await check("equipment", "$1.2 million", short, short)).held, undefined);
});

test("the wrong kind of value is held back", async () => {
  assert.match((await check("savings", "annual savings", "Finance has confirmed annual savings of $84,000")).held, /right kind/);
});

test("an answer in the wrong shape stops with a message", async () => {
  for (const answer of [null, "hello", [], { note: "sorry" }]) {
    await assert.rejects(readWithAI(torque, async () => answer), /shape/);
  }
});

test("the AI is told about every fact, and given the whole case", async () => {
  let message;
  await readWithAI(torque, async (m) => ((message = m), { title: null }));
  for (const fact of FACTS) assert.ok(message.includes(`- ${fact.id}: ${fact.name}`));
  assert.ok(message.includes(torque));
});

// ---- The arithmetic -----------------------------------------------------------

test("the wrong total in the calibration case gets a warning, and the others don't", () => {
  for (const name of ["coating", "kitting", "records"]) assert.deepEqual(checkSums(readWithRules(open(name))), [], name);
  const warnings = checkSums(readWithRules(open("calibration")));
  assert.equal(warnings.length, 1);
  assert.match(warnings[0].text, /\$71,500.*\$75,100.*\$3,600/);
});

test("a payback period or dates that can't be right get a warning", () => {
  const facts = readWithRules("Total investment: $100,000\nAnnual savings: $50,000\nPayback period: 6 months\nStart date: May 5, 2027\nCompletion date: April 5, 2027");
  assert.deepEqual(checkSums(facts).map((w) => w.title), ["The payback period looks off", "The dates are out of order"]);
  assert.match(checkSums(facts)[0].text, /about 24 months/);
});

test("the kitting case is missing exactly two facts", () => {
  assert.deepEqual(missingFacts(readWithRules(open("kitting"))).map((fact) => fact.id), ["savings", "payback"]);
});
