// ============================================================================
// finder.js - THE AI OPPORTUNITY FINDER, START TO FINISH
//
// The whole tool is these three steps:
//   1. Put the person's words into our instructions  (instructions.js)
//   2. Ask the AI                                    (passed in as "ask")
//   3. Check the answer before showing it            (read-answer.js)
//
// "ask" is handed in from outside instead of being built in here. The page
// hands in the real AI. A test hands in a pretend one, so the tool can be
// tested without using AI at all.
// ============================================================================

import { buildFinderMessage } from "./instructions.js";
import { readAnswer } from "./read-answer.js";

// Goes in:   taskText, the person's description of their task
//            ask, a function that sends a message to an AI and returns its answer
// Comes out: the checked answer, ready to show
export async function findOpportunities(taskText, ask) {
  if (!taskText.trim()) throw new Error("Describe a task first.");
  const answer = await ask(buildFinderMessage(taskText)); // "await" means wait for the answer
  return readAnswer(answer, taskText);
}
