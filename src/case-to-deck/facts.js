// ============================================================================
// facts.js - THE LIST OF FACTS TO LOOK FOR
//
// What this file is for:
//   A business case can be long, but the slides only need 16 facts from it.
//   This file lists those facts. The rest of the tool reads this list, so to
//   look for something new, you add it here.
//
// Each fact has four parts:
//   id     - a short name the code uses
//   name   - the name people see
//   type   - what kind of value it is (see VALUE_PATTERNS below)
//   labels - the words a page might use for it. Different people write
//            "Annual savings" or "Yearly benefit" for the same thing.
// ============================================================================

export const FACTS = [
  // --- Who is asking, and for what ---
  { id: "title",       name: "Project title",         type: "text",   labels: ["Business case"] },
  { id: "owner",       name: "Owner",                 type: "text",   labels: ["Owner", "Sponsor", "Requested by"] },
  { id: "problem",     name: "Problem",               type: "text",   labels: ["Problem", "Current situation"] },
  { id: "decision",    name: "Decision requested",    type: "text",   labels: ["Decision requested", "Approval sought"] },

  // --- What it costs ---
  { id: "equipment",   name: "Equipment",             type: "money",  labels: ["Equipment", "Hardware"] },
  { id: "labor",       name: "Installation labor",    type: "money",  labels: ["Installation labor", "Setup labor"] },
  { id: "training",    name: "Training",              type: "money",  labels: ["Training", "Staff instruction"] },
  { id: "contingency", name: "Contingency",           type: "money",  labels: ["Contingency", "Reserve"] },
  { id: "total",       name: "Total investment",      type: "money",  labels: ["Total investment", "Capital request"] },

  // --- What the company gets back ---
  { id: "savings",     name: "Annual savings",        type: "money",  labels: ["Annual savings", "Yearly benefit"] },
  { id: "payback",     name: "Payback period",        type: "months", labels: ["Payback period", "Break-even"] },
  { id: "hours",       name: "Hours saved per month", type: "hours",  labels: ["Hours saved per month", "Monthly time returned"] },

  // --- When it happens, and what could go wrong ---
  { id: "start",       name: "Start date",            type: "date",   labels: ["Start date", "Kickoff"] },
  { id: "finish",      name: "Completion date",       type: "date",   labels: ["Completion date", "Go-live"] },
  { id: "risk",        name: "Main risk",             type: "text",   labels: ["Main risk", "Biggest concern"] },
  { id: "mitigation",  name: "Mitigation",            type: "text",   labels: ["Mitigation", "Risk response"] },
];

// ----------------------------------------------------------------------------
// VALUE PATTERNS - what each type of value looks like
//
// The code between the slashes is a "regular expression", a small search
// pattern. The ones used here:
//   \d    any digit, 0 to 9           \d{3}  exactly three digits
//   \s*   any spaces, or none         ?      the thing before it is optional
//   \b    the end of a word           |      or
//   (?:)  keeps a few things together
//
// The "i" means capital letters don't matter. NUMBER is the part that money,
// months and hours share: 49,500 or 1.5 or 95.
// ----------------------------------------------------------------------------
const NUMBER = String.raw`\d+(?:,\d{3})*(?:\.\d+)?`;
const NUMBER_OR_WORD = String.raw`(?:${NUMBER}|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|eighteen|twenty)\b)`;
const MONTH = String.raw`(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?`;
const pattern = (text) => new RegExp(text, "i");

export const VALUE_PATTERNS = {
  money:  pattern(String.raw`\$\s?${NUMBER}(?:\s?(?:k|m|thousand|million|billion)\b)?`), // $49,500 or $1.2 million
  months: pattern(String.raw`${NUMBER_OR_WORD}[\s-]*(?:weeks?|months?|years?)\b`), // 14 months
  hours:  pattern(String.raw`${NUMBER_OR_WORD}[\s-]*(?:hours?|hrs?)\b`),           // 95 hours
  date:   pattern(String.raw`\b${MONTH}\s+(?:\d{1,2}(?:st|nd|rd|th)?,?\s+)?\d{4}\b|\b\d{1,2}\s+${MONTH}\s+\d{4}\b|\b\d{1,2}/\d{1,2}/\d{2,4}\b|\bQ[1-4]\s+\d{4}\b`), // April 5, 2027, or Q3 2027
  text:   /\S.*/, // any words at all
};
