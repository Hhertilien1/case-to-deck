// ============================================================================
// cli.js - RUN CASE TO DECK FROM THE TERMINAL
//
// What this file is for:
//   It opens a business case, sends it to the reader, and prints what the
//   reader found. "CLI" is short for "command line interface", which means a
//   program you use by typing in the terminal.
//
// How to run it:
//   npm run deck                         reads the practice case
//   node src/cli.js path/to/a/page.txt   reads any page you choose
//   node src/cli.js path/to/a/case.docx  reads a Word file
// ============================================================================

import { readFileSync } from "node:fs"; // Node's built-in tool for opening files
import { FACTS } from "./facts.js";
import { openFile } from "./open-file.js";
import { readWithRules } from "./rules-reader.js";

// --- Step 1: find out which page to read -----------------------------------
// process.argv holds the words typed in the terminal. The first two are
// "node" and the file to run, so the page's path is the third. Counting starts
// at 0, which makes it number 2.
const path = process.argv[2];
if (!path) {
  console.error("Tell me which page to read, for example: node src/cli.js cases/kitting.txt");
  process.exit(1); // stop here; 1 means "something went wrong"
}

// --- Step 2: open the page --------------------------------------------------
let bytes;
try {
  bytes = readFileSync(path); // the file's raw contents
} catch {
  console.error(`I could not open "${path}". Check the spelling and the folder.`);
  process.exit(1);
}

let caseText;
try {
  caseText = await openFile(path, bytes); // "await" means wait for the answer
} catch (problem) {
  console.error(problem.message);
  process.exit(1);
}

// --- Step 3: find the facts -------------------------------------------------
const found = readWithRules(caseText);

// --- Step 4: print one line per fact ----------------------------------------
let count = 0;
for (const fact of FACTS) {
  const result = found[fact.id];
  if (result) count = count + 1;
  // padEnd adds spaces so that the values line up in a column
  console.log(fact.name.padEnd(24) + (result ? result.value : "MISSING"));
}
console.log(`\n${count} of ${FACTS.length} facts found`);
