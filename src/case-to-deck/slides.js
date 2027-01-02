// ============================================================================
// slides.js - WHICH FACT GOES ON WHICH SLIDE
//
// What this file is for:
//   This is the slide template. Change it to move a fact, or add a slide. How
//   the slides look is in src/page/style.css.
//
//   The last slide isn't here, because it doesn't show facts. It lists what
//   still has to be settled before the review.
// ============================================================================

export const SLIDES = [
  { id: "cover", title: "",                          facts: ["title", "owner", "decision"] },
  { id: "why",   title: "The problem and the return", facts: ["problem", "savings", "payback", "hours"] },
  { id: "cost",  title: "What it costs",              facts: ["equipment", "labor", "training", "contingency", "total"] },
  { id: "plan",  title: "Schedule and risk",          facts: ["start", "finish", "risk", "mitigation"] },
];
