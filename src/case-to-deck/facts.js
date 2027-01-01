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
//   \d   any digit, 0 to 9            [\d,]*  any run of digits and commas
//   \s*  any spaces, or none          ?       the thing before it is optional
//   \b   the end of a word            i       ignore capital letters
// ----------------------------------------------------------------------------
export const VALUE_PATTERNS = {
  money:  /\$\d[\d,]*/,               // $49,500
  months: /\d+\s*(months?|years?)\b/i, // 14 months
  hours:  /\d[\d,]*\s*hours?\b/i,      // 95 hours
  date:   /(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s+\d{4}/i, // April 5, 2027
  text:   /\S.*/,                      // any words at all
};
