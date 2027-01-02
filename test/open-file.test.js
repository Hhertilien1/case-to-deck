// ============================================================================
// open-file.test.js - DOES A WORD FILE GIVE THE SAME WORDS AS THE TEXT FILE?
//
// Run every test with: npm test
// ============================================================================

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { openFile } from "../src/case-to-deck/open-file.js";

// Opens a file from the cases/ folder
const open = (path) => openFile(path, readFileSync(new URL(`../cases/${path}`, import.meta.url)));

// Blank lines don't matter, so compare only the lines with words on them
const linesOf = (text) => text.split("\n").map((line) => line.trim()).filter(Boolean);

for (const name of ["coating", "kitting", "records", "calibration", "torque"]) {
  test(`${name}: the Word file and the text file say the same thing`, async () => {
    assert.deepEqual(linesOf(await open(`word/${name}.docx`)), linesOf(await open(`${name}.txt`)));
  });
}

test("files it can't read get a clear message", async () => {
  const words = new TextEncoder().encode("hello");
  await assert.rejects(openFile("case.pdf", words), /Use a Word file/);
  await assert.rejects(openFile("case.docx", words), /couldn't be opened/); // not really a Word file
  await assert.rejects(openFile("case.txt", new Uint8Array()), /no words/);
});
