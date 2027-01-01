# Build log

A short entry for each day of work: what was built, what was learned, and what comes next.

## Before this repository

In late December 2026 I had Claude make a quick prototype of the idea, and I tested it by hand. I ran it on a
case written in full sentences, on one with missing numbers, and on its "tough reviewer", which lists hard
questions about a case.

Using it gave me changes I wanted, such as starting empty instead of opening with an example. This repository
rebuilds the tool from the start in small pieces.

## January 1, 2027

**Built**

- The project folders and the list of 16 facts
- Five made-up business cases, each in Word and plain text, and each testing something different
- A simple reader for labelled lines
- A terminal command that prints what was found
- The first version of these documents

**Decided**

- Start empty, and let a person upload a case
- Leave saved projects out of the first version
- Comment every file, and keep these documents next to the code

**Checked**

- I ran it on my own Windows computer and got the same result as the first test.

- On the kitting carts page, the reader finds 14 of 16 facts. The other two, annual savings and payback
  period, really aren't there. The page says they are waiting on Finance, so "missing" is the right answer.
- On the torque tools page, which is written in full sentences, it finds only 1 of 16. That shows why an AI
  reader is needed.
- On the calibration page it finds all 16, but doesn't notice that the total is wrong. A check for that comes later.

**Next**

- The AI reader, and the check that stops made-up numbers
