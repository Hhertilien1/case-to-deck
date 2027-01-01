# Build log

A short entry for each day of work: what was built, what was learned, and what comes next.

## Before this repository

The idea was first tried out as a quick prototype made with Claude in late December 2026. This repository
rebuilds it from the start in small pieces, so that each part is understood and explained.

## January 1, 2027

**Built**

- The project folders and the list of 16 facts
- Five made-up business cases, each in Word and plain text, and each testing something different
- A simple reader for labelled lines
- A terminal command that prints what was found
- The first version of these documents

**Checked**

- On the kitting carts page, the reader finds 14 of 16 facts. The other two, annual savings and payback
  period, really aren't there. The page says they are waiting on Finance, so "missing" is the right answer.
- On the torque tools page, which is written in full sentences, it finds only 1 of 16. That shows why an AI
  reader is needed.
- On the calibration page it finds all 16, but doesn't notice that the total is wrong. A check for that comes later.

**Next**

- The AI reader, and the check that stops made-up numbers
