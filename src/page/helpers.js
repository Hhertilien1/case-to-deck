// ============================================================================
// helpers.js - SMALL JOBS BOTH TOOLS' PAGES NEED
// ============================================================================

// A short way to get something on the page by its id
export const get = (id) => document.getElementById(id);

// Makes a new piece of the page, such as a list item, with text in it.
// textContent treats everything as plain words, so nothing typed by a person,
// found in a file or written by the AI can run as code.
export function make(tag, text = "", className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

// Shows a message in the place with that id. Pass true for a problem.
export function showMessage(id, text, isProblem = false) {
  get(id).textContent = text;
  get(id).className = isProblem ? "message problem" : "message";
}

// Slides the page down to something, unless the person's computer is set to
// keep movement to a minimum. Then it jumps there.
export function scrollToPart(element) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({ behavior: still ? "auto" : "smooth" });
}
