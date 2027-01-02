// ============================================================================
// powerpoint.js - MAKE THE POWERPOINT FILE
//
// What this file is for:
//   draw-slides.js says what goes where. This file puts it into a real .pptx
//   file that a person can open and change. The writing of the file itself is
//   done by PptxGenJS, a free library kept in lib/.
//
//   The line each fact came from goes in the speaker notes, and so does the
//   working for every calculated number. The proof stays with the slides after
//   they leave this page.
// ============================================================================

import { sizeThatFits } from "./draw-slides.js";
import { FACTS } from "./facts.js";
import { PLACES } from "./trace.js";

const INK = "10201D", QUIET = "4C5C58", WHITE = "FFFFFF";

// ----------------------------------------------------------------------------
// makePowerPoint - build the whole file
//
// Goes in:   Library, the PptxGenJS library, and Zip, the JSZip one inside it
//            slides, from drawSlides
//            facts, gaps and theme, the same ones the page shows
// Comes out: the finished file, ready to save
// ----------------------------------------------------------------------------
export async function makePowerPoint({ Library, Zip }, { slides, facts, gaps, theme }) {
  const deck = new Library();
  deck.layout = "LAYOUT_WIDE"; // 13.33 by 7.5 inches
  deck.title = slides[0].title;
  deck.theme = { headFontFace: "Calibri", bodyFontFace: "Calibri" };
  addLayouts(deck, theme);

  for (const { id, title, facts: ids, items, math } of slides) {
    const isCover = id === "cover";
    const slide = deck.addSlide({ masterName: isCover ? "COVER" : "INSIDE" });
    slide.addText(title, { placeholder: "title", fontSize: isCover ? sizeThatFits(title, 6.7, 2.2, 42) : 32 });
    for (const item of items) addItem(deck, slide, item);
    slide.addNotes(notesFor(ids, math, facts, gaps));
  }

  return withoutEmptyFolders(Zip, await deck.write({ outputType: "arraybuffer" }));
}

// A .pptx is a zip folder, like a Word file. The library leaves entries for the
// folders themselves in it, and some online viewers won't open a file that has
// them. This copies everything else into a clean zip.
async function withoutEmptyFolders(Zip, file) {
  const from = await Zip.loadAsync(file);
  const to = new Zip();
  for (const item of Object.values(from.files)) {
    if (!item.dir) to.file(item.name, await item.async("uint8array"), { createFolders: false });
  }
  return to.generateAsync({ type: "blob", compression: "DEFLATE" });
}

// ----------------------------------------------------------------------------
// addLayouts - the two looks a slide can have: the dark cover, and the white
// inside slides. In PowerPoint these show up as layouts, with a real title box.
// ----------------------------------------------------------------------------
function addLayouts(deck, theme) {
  const draftLine = (color) => ({ text: { text: "Draft for a person to review", options: { x: 0.8, y: 6.95, w: 6, h: 0.3, margin: 0, fontSize: 12, color } } });
  const titleBox = (options) => ({ placeholder: { options: { name: "title", type: "title", x: 0.8, margin: 0, bold: true, align: "left", ...options }, text: "" } });

  deck.defineSlideMaster({
    title: "COVER",
    background: { color: theme.dark },
    objects: [titleBox({ y: 1.2, w: 6.7, h: 2.2, fontSize: 42, color: WHITE, valign: "top" }), draftLine(WHITE)],
  });
  deck.defineSlideMaster({
    title: "INSIDE",
    background: { color: WHITE },
    objects: [
      { rect: { x: 0, y: 0, w: 0.28, h: 7.5, fill: { color: theme.dark } } }, // the strip down the left edge
      titleBox({ y: 0.5, w: 11.8, h: 0.8, fontSize: 32, color: theme.dark, valign: "top" }),
      draftLine(QUIET),
    ],
    slideNumber: { x: 12.1, y: 6.95, w: 0.5, h: 0.3, fontSize: 12, color: QUIET },
  });
}

// ----------------------------------------------------------------------------
// addItem - one thing from the list: a box, some words, or a chart
// ----------------------------------------------------------------------------
function addItem(deck, slide, item) {
  const { x, y, w, h } = item;

  if (item.kind === "box") {
    slide.addShape(item.round ? deck.ShapeType.ellipse : deck.ShapeType.rect, { x, y, w, h, fill: { color: item.fill } });
  } else if (item.kind === "text") {
    slide.addText(item.text, {
      x, y, w, h, margin: 0, fontSize: item.size, color: item.color, bold: item.bold,
      valign: item.middle ? "middle" : "top", align: item.center ? "center" : "left",
      ...(item.fill && { fill: { color: item.fill } }),
    });
  } else {
    // A real chart, so a person can change its numbers in PowerPoint
    slide.addChart(deck.ChartType.bar, [{ name: "Amount", labels: item.rows.map((row) => row.name), values: item.rows.map((row) => row.amount) }], {
      x, y, w, h, barDir: "bar", barGapWidthPct: 45, altText: "Bar chart: " + item.rows.map((row) => `${row.name} ${row.text}`).join(", "),
      chartColors: item.rows.map((row) => row.color),
      catAxisOrientation: "maxMin", catAxisLabelFontSize: 15, catAxisLabelColor: INK, catAxisLabelFontFace: "Calibri", catAxisLineShow: false, // the first row goes on top
      valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: Math.max(...item.rows.map((row) => row.amount)) * 1.25, // room for the amounts
      valGridLine: { style: "none" }, catGridLine: { style: "none" },
      showValue: true, dataLabelFormatCode: "$#,##0", dataLabelPosition: "outEnd", dataLabelFontSize: 16, dataLabelFontBold: true, dataLabelColor: INK, dataLabelFontFace: "Calibri",
    });
  }
}

// ----------------------------------------------------------------------------
// notesFor - the speaker notes: where each fact on the slide came from, and how
// each calculated number was worked out
// ----------------------------------------------------------------------------
function notesFor(ids, math, facts, gaps) {
  const notes = ids.map((id) => {
    const { name } = FACTS.find((fact) => fact.id === id);
    if (facts[id]) return `${name}: ${facts[id].value}. From the line: "${facts[id].quote}"`;
    const gap = gaps.find((g) => g.id === id);
    return `${name}: missing. ${PLACES[gap.place]}. ${gap.why}`;
  });
  if (notes.length) notes.unshift("Where each fact came from");
  if (math.length) notes.push("", "How the calculated numbers were worked out", ...math);
  return notes.join("\n") || "These are the steps to finish before anyone presents this.";
}
