# Requirements

Written January 1, 2027. This is the list of what each tool must do. An item is marked "Yes" when it works.

## What the AI Opportunity Finder must do

| # | Requirement | Done |
| --- | --- | --- |
| F1 | Read a task described in someone's own words | Yes |
| F2 | Have written instructions for the AI that anyone can read and change | Yes |
| F3 | Get an answer from the AI through the user's own Claude account, with no API key required | Built, not yet tried with the real AI |
| F4 | Break the task into steps, labeled AI, tool or person | Built, not yet tried with the real AI |
| F5 | Show the employee's own words behind every step, and reject a step that has none | Yes |
| F6 | Start with a verdict: build a tool, just ask AI, or can't decide yet | Built, not yet tried with the real AI |
| F7 | List what the employee left out, as questions | Built, not yet tried with the real AI |
| F8 | Draft a one-page plan for the tool | Built, not yet tried with the real AI |
| F9 | Work on a private web page that starts empty | Yes |
| F10 | Be scored against practice tasks with answers written beforehand | No |

## What Case to Deck must do

| # | Requirement | Done |
| --- | --- | --- |
| R1 | Read a business case from a text file | Yes |
| R2 | Look for 16 facts, such as total investment, payback period and main risk | Yes |
| R3 | Find facts on lines written as "Label: value", without AI | Yes |
| R4 | Accept different labels for the same fact, such as "Annual savings" and "Yearly benefit" | Yes |
| R5 | Keep the line each fact came from, so a person can check it | Yes |
| R6 | Report a fact as missing instead of guessing | Yes |
| R7 | Use AI to find facts in pages written in full sentences | No |
| R8 | Reject any AI answer that isn't backed up by the page | No |
| R9 | Start empty in a browser, let a person upload a Word or text file, and show it next to the draft slides | No |
| R10 | Download the slides as a PowerPoint file | No |
| R11 | For each missing fact, say whether the page, the instructions or the slide template lost it | No |
| R12 | Warn when the cost lines don't add up to the stated total | No |
| R13 | Score the tool against practice pages with known answers | No |

## Rules it must follow

- **Privacy:** only made-up examples are used. Real ones would need an AI service the company has approved.
- **Security:** no API key is required. If someone adds their own, it stays in a private file that is never
  saved to GitHub.
- **Honesty:** every result says it is a draft for a person to review.
- **Readable code:** every file starts by saying what it is for, and comments explain each step.

## Left out on purpose

- Release to the public. This is a demonstration project.
- User accounts and saved projects. A downloaded file is enough for a first version.
- Changing the page's numbers. If a total looks wrong, the tool warns and a person decides.
