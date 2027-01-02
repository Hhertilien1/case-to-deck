// ============================================================================
// slide-view.js - DRAW THE SLIDES ON THE PAGE
//
// What this file is for:
//   draw-slides.js says what goes where, in inches. This file turns that into
//   pieces of the page. powerpoint.js does the same job for the .pptx file.
//
//   Sizes are in "cqw", which is 1% of the slide's own width. That way a slide
//   keeps its shape on any screen.
// ============================================================================

import { sizeThatFits } from "../case-to-deck/draw-slides.js";
import { make } from "./helpers.js";

const cqw = (inches) => `${(inches / 13.333) * 100}cqw`;
const letters = (points) => cqw(points / 72); // 72 points make an inch
const color = (code) => `#${code}`;

// Goes in:   slide, one entry from drawSlides
//            theme, its colors
// Comes out: one piece of the page, ready to add
export function slideOnPage(slide, theme) {
  const isCover = slide.id === "cover";
  const view = make("div", "", "slide");
  view.style.background = color(isCover ? theme.dark : "FFFFFF");

  // The same title places as the two layouts in powerpoint.js
  const title = make("h4");
  title.append(words(slide.title, isCover ? "title" : null));
  place(title, isCover ? { x: 0.8, y: 1.2, w: 6.7, h: 2.2 } : { x: 0.8, y: 0.5, w: 11.8, h: 0.8 });
  title.style.fontSize = letters(isCover ? sizeThatFits(slide.title, 6.7, 2.2, 42) : 32);
  title.style.color = color(isCover ? "FFFFFF" : theme.dark);
  view.append(title);

  if (!isCover) {
    const edge = make("div");
    place(edge, { x: 0, y: 0, w: 0.28, h: 7.5 });
    edge.style.background = color(theme.dark);
    view.append(edge);
  }

  for (const item of slide.items) view.append(item.kind === "bars" ? bars(item) : boxOrWords(item));

  const foot = make("div", "Draft for a person to review");
  place(foot, { x: 0.8, y: 6.95, w: 6, h: 0.3 });
  foot.style.fontSize = letters(12);
  foot.style.color = color(isCover ? "FFFFFF" : "4C5C58");
  view.append(foot);

  const frame = make("div", "", "slide-frame");
  frame.append(view);
  return frame;
}

// Puts something at its spot on the slide
function place(element, { x, y, w, h }) {
  element.classList.add("item");
  Object.assign(element.style, { left: cqw(x), top: cqw(y), width: cqw(w), height: cqw(h) });
}

// A fact becomes a button that finds its line. Anything else is plain words.
function words(text, fact) {
  if (!fact) return make("span", text);
  const button = make("button", text);
  button.dataset.fact = fact;
  button.setAttribute("aria-pressed", "false");
  return button;
}

function boxOrWords(item) {
  const element = make("div");
  place(element, item);
  if (item.fill) element.style.background = color(item.fill);
  if (item.round) element.style.borderRadius = "50%";
  if (item.kind === "text") {
    element.append(words(item.text, item.fact));
    element.style.color = color(item.color);
    element.style.fontSize = letters(item.size);
    element.style.fontWeight = item.bold ? 700 : 400;
    if (item.middle) element.style.alignItems = "center";
    if (item.center) element.style.justifyContent = "center";
  }
  return element;
}

// Each bar is measured against the biggest one, which gets the full length
function bars(item) {
  const chart = make("div", "", "bars");
  place(chart, item);
  chart.style.fontSize = letters(16);
  const biggest = Math.max(...item.rows.map((row) => row.amount), 1);
  for (const row of item.rows) {
    const bar = make("div", "", "bar");
    bar.style.width = `${(row.amount / biggest) * 75}%`; // leaves room for the amount
    bar.style.background = color(row.color);
    const line = make("div", "", "bar-line");
    line.append(bar, words(row.text, row.fact));
    chart.append(make("div", row.name), line);
  }
  return chart;
}
