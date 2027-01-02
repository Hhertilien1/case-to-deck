// ============================================================================
// ask-ai.js - THE CONNECTION TO THE AI
//
// What this file is for:
//   It sends a message to Claude and brings back the answer.
//
// How it works without an API key:
//   The page is hosted on claude.ai, which gives it a built-in way to ask
//   Claude through the account of the person who has the page open. Their
//   browser asks them for permission the first time. Nothing secret is stored.
//
//   Anywhere else, such as a page opened straight from your computer, that
//   built-in way doesn't exist, and connectToAI gives back null.
// ============================================================================

// ----------------------------------------------------------------------------
// connectToAI - get the "ask" function, or null if there is no AI here
// ----------------------------------------------------------------------------
export async function connectToAI() {
  // "sample" is claude.ai's name for the ability to ask Claude something.
  // The ?. means "only if it exists", so this is safe on any page.
  const claude = await window.claude?.use("sample");
  if (!claude) return null;

  return async function ask(message) {
    try {
      // .json asks for organized data instead of a paragraph.
      // cache: false means a fresh answer each time, never a saved one.
      return await claude.json(message, { cache: false });
    } catch (problem) {
      throw new Error(explain(problem));
    }
  };
}

// ----------------------------------------------------------------------------
// explain - turn an error code into something a person can act on
// ----------------------------------------------------------------------------
function explain(problem) {
  if (problem?.code === "not_granted") return "This page needs your permission to use Claude. Press the button again and choose Allow.";
  if (problem?.code === "rate_limited") return "Claude is busy right now. Wait a minute, then try again.";
  return "Claude didn't send back a usable answer. Try again.";
}
