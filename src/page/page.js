// ============================================================================
// page.js - STARTS THE PAGE
//
// What this file is for:
//   The page holds two separate tools. This file switches between them and
//   connects to the AI once, for both. What each tool's buttons do is in its
//   own file: finder-page.js and deck-page.js.
// ============================================================================

import { connectToAI } from "../shared/ask-ai.js";
import { get } from "./helpers.js";
import { startFinder } from "./finder-page.js";
import { startDeck } from "./deck-page.js";

// ----------------------------------------------------------------------------
// SWITCHING TOOLS - show one tool and hide the other
// ----------------------------------------------------------------------------
const TOOLS = ["finder", "deck"];

function showTool(chosen) {
  for (const tool of TOOLS) {
    get(`${tool}-tool`).hidden = tool !== chosen;
    get(`show-${tool}`).setAttribute("aria-pressed", tool === chosen);
  }
}
for (const tool of TOOLS) get(`show-${tool}`).addEventListener("click", () => showTool(tool));

// ----------------------------------------------------------------------------
// START
// ----------------------------------------------------------------------------

// If the page is updated while it's open, keep what the person typed
window.claude?.hot?.snapshot?.(() => ({
  task: get("task").value,
  caseText: get("case-text").value,
  tool: get("deck-tool").hidden ? "finder" : "deck",
}));
window.claude?.hot?.ready?.((saved) => {
  if (saved?.task && !get("task").value) get("task").value = saved.task;
  if (saved?.caseText && !get("case-text").value) get("case-text").value = saved.caseText;
  if (TOOLS.includes(saved?.tool)) showTool(saved.tool);
});

// Connect to the AI, then hand the connection to both tools. "ask" is null when
// there is no AI here, and each tool says so in its own way.
const ask = await connectToAI();
startFinder(ask);
startDeck(ask);
