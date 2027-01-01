// ============================================================================
// cli.js - RUN THE OPPORTUNITY FINDER FROM THE TERMINAL
//
// What this file is for:
//   It opens a task description and shows the exact message the AI will get.
//   It doesn't call the AI yet. That is the next piece to be built.
//
// How to run it:
//   npm run finder                            uses Maria's task
//   node src/finder/cli.js tasks/maria.txt    uses any task you choose
// ============================================================================

import { readFileSync } from "node:fs"; // Node's built-in tool for opening files
import { buildFinderMessage } from "./instructions.js";

// --- Step 1: find out which task to read ------------------------------------
// process.argv holds the words typed in the terminal. Number 2 is the path.
const path = process.argv[2];
if (!path) {
  console.error("Tell me which task to read, for example: node src/finder/cli.js tasks/maria.txt");
  process.exit(1); // stop here; 1 means "something went wrong"
}

// --- Step 2: open it --------------------------------------------------------
let taskText;
try {
  taskText = readFileSync(path, "utf8");
} catch {
  console.error(`I could not open "${path}". Check the spelling and the folder.`);
  process.exit(1);
}

// An empty file would leave the AI with nothing to read.
if (!taskText.trim()) {
  console.error(`"${path}" is empty. Describe a task in it first.`);
  process.exit(1);
}

// --- Step 3: show the message -----------------------------------------------
console.log("This is the message the AI will get. Nothing has been sent yet.\n");
console.log(buildFinderMessage(taskText));
