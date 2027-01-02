# Build log

A short entry for each day of work: what was built, what was learned, and what comes next.

## Before this repository

In late December 2026 I tested a quick prototype of Case to Deck by hand. I ran it on a case written in full
sentences, on one with missing numbers, and on its "tough reviewer", which lists hard questions about a case.

Using it gave me changes I wanted, such as starting empty instead of opening with an example. This repository
rebuilds the tool from the start in small pieces.

## January 1, 2027

**Built**

- The project folders and the list of 16 facts
- Five made-up business cases, each in Word and plain text, and each testing something different
- A simple reader for labelled lines
- A terminal command that prints what was found
- The first version of these documents
- A second tool, the AI Opportunity Finder: its instructions for the AI, and four made-up tasks with the
  expected answers written down first
- Two more practice tasks: a cabinet shop's paperwork, and a messy shift handoff
- The finder's first working version: the AI connection, the check on its answers, and a page that starts empty

**Decided**

- Start empty, and let a person upload a case
- Make the AI Opportunity Finder the main tool, and keep Case to Deck separate in its own folder
- Run the AI on a hosted page through the user's own Claude account, so no paid API key is needed
- Leave saved projects out of the first version
- Comment every file, and keep these documents next to the code

**Checked**

- I ran Case to Deck on my own Windows computer and got the same result as the first test.
- On the kitting carts page, the reader finds 14 of 16 facts. The other two, annual savings and payback
  period, really aren't there. The page says they are waiting on Finance, so "missing" is the right answer.
- On the torque tools page, which is written in full sentences, it finds only 1 of 16. That shows why an AI
  reader is needed.
- With a pretend AI, the finder held back a step nobody wrote and a number nobody gave, and it moved a
  decision from the AI back to a person.
- I ran the finder with the real AI for the first time, on Maria's task. The answer matched what was written
  down beforehand: can't decide yet, plain code checks the total, and the decision stays with Maria.
- One thing to fix: it asked six follow-up questions, which is too many to answer. Now it asks four at most.
- I added one line to Maria's task: "Twenty of us do this every week, and each one takes about an hour." The first
  try still said "can't decide yet", and its reason was that the facts came "from a draft". Most likely, an
  earlier answer had been pasted into the box along with the task.
- I ran it again with a clean box, and it changed to "build a tool", with the twenty people as the reason.
- Fix: the page now spots an old answer in the box and asks for it to be cleared before the AI sees it.
- I ran it on a messy shift handoff task, with the expected answer written first. The verdict and every label
  matched, including leaving the machine safety call to a person. Two things were wrong: it asked how often and how
  many people when the text already said so, and it gave a reason the person never mentioned.
- Fix: the AI must now point to the words that say how often, how many and how long. Plain code asks only about the
  ones it can't find. The instructions also limit the reason to what the person said.
- On the calibration page it finds all 16, but doesn't notice that the total is wrong. A check for that comes later.

## January 2, 2027

**Built**

- Case to Deck opens Word files, and turns table rows into labelled lines
- Its AI reader, for cases written in full sentences, and the check on every fact the AI gives back
- Warnings when the costs, the payback period or the dates don't agree
- Case to Deck's own tab on the page: upload a case, get five draft slides beside it, and click a fact to see
  the line it came from
- The first automatic tests, which run with `npm test`
- Two features I had used in the prototype and missed in the new version: an explanation of where each missing fact
  got lost, and the PowerPoint download

**Checked**

- All five Word files give the same words as their text versions.
- On the calibration case, it now warns that the costs come to $71,500 while the page says $75,100. The other
  labelled cases get no warning.
- With a pretend AI, a number that isn't in the page is held back. So is part of a bigger number, such as $6,000
  taken from $6,000,000.
- Found and fixed: the simple reader cut "$1.2 million" down to "$1".
- On the kitting case, savings and payback are traced to the business case, and the line "To be confirmed by Finance"
  lights up. On the torque case without AI, the 15 missing facts are traced to the reading.
- The PowerPoint files were opened in LibreOffice, and every slide came out right.
- I ran the torque tools case with the real AI. It found 16 of 16 facts, and the simple reader finds 1.
- I opened the download in PowerPoint. It worked, but the slides looked plain and wasted a lot of space.
- Fix: a new design with a cost chart, a payback chart, a timeline, a list of what was checked, and four color sets
  to choose from. Every added number is calculated from facts that passed the check, and labeled that way.

**Next**

- Run the other four cases with the real AI
- Run the other practice tasks with the real AI and compare them with the expected answers
- Tests for the finder
