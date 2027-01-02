// ============================================================================
// slides.js - WHICH FACT GOES ON WHICH SLIDE, AND THE COLORS
//
// What this file is for:
//   This is the slide template. Change it to move a fact, rename a slide or add
//   a color. Where things sit on each slide is in draw-slides.js.
//
//   needs - the slide is left out unless all of these were found. A chart of
//           savings makes no sense when nobody knows the savings.
// ============================================================================

export const SLIDES = [
  { id: "cover",  title: "",                        facts: ["title", "owner", "decision", "total", "savings", "payback", "hours"] },
  { id: "why",    title: "The problem and the return", facts: ["problem", "savings", "payback", "hours"] },
  { id: "cost",   title: "What it costs",           facts: ["equipment", "labor", "training", "contingency", "total"] },
  { id: "payoff", title: "When it pays for itself", facts: ["total", "savings", "payback"], needs: ["total", "savings"] },
  { id: "plan",   title: "Schedule and risk",       facts: ["start", "finish", "risk", "mitigation"] },
  { id: "last",   title: "Before the review",       facts: [] },
];

// ----------------------------------------------------------------------------
// THEMES - the colors a person can choose from
//   dark    the cover, and the strongest boxes
//   accent  the color that draws the eye
//   soft    the pale boxes behind facts
// Each color is six letters and numbers: two for red, two for green, two for blue.
// ----------------------------------------------------------------------------
export const THEMES = {
  green:    { name: "Green and coral",  dark: "00463C", accent: "FF6F59", soft: "EAF4EC" },
  navy:     { name: "Navy and gold",    dark: "14284B", accent: "F2A33A", soft: "E9EFF8" },
  plum:     { name: "Plum and teal",    dark: "4A1942", accent: "1FA39A", soft: "F6ECF3" },
  charcoal: { name: "Charcoal and blue", dark: "22282E", accent: "3B82E0", soft: "EDF1F5" },
};
