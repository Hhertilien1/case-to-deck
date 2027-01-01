# Case to Deck

Turns a written business case into draft review slides, and checks every number against its source.

## The problem

An employee writes a page asking for money. Their boss wants to see it as a few slides. Today someone
copies the numbers across by hand, which is slow, and a wrong or missing number is easy to overlook.

## How it will work

1. **Read** the page and find the key facts, such as total cost and payback period.
2. **Check** that each fact is really in the page, so a made-up number never reaches a slide.
3. **Build** the draft slides.
4. **Trace** anything missing back to the step that lost it.

## What works so far

- [x] A simple reader that finds facts on labelled lines (no AI)
- [ ] An AI reader for pages written in full sentences
- [ ] The check against the source
- [ ] A web page that shows the case next to the slides
- [ ] PowerPoint download
- [ ] Tracing missing facts
- [ ] Tests with known answers

## Run it

You need [Node.js](https://nodejs.org) 20 or newer. There is nothing else to install yet.

```
npm start
```

To read a different page, give its path:

```
node src/cli.js cases/kitting.txt
```

## What is in each folder

| Path | What it holds |
| --- | --- |
| `cases/` | Made-up business cases to practice on |
| `src/facts.js` | The list of 16 facts the tool looks for |
| `src/readers/` | The code that finds those facts in a page |
| `src/cli.js` | Runs the tool from the terminal |
| `docs/` | Why and how it was built |

## Documents

1. [Proposal](docs/1-proposal.md): the problem and the idea
2. [Requirements](docs/2-requirements.md): what the tool must do, and what is done
3. [Design](docs/3-design.md): how the pieces fit together, and why
4. [Build log](docs/4-build-log.md): what was built each day

## Good to know

- Every company, person and number in `cases/` is fictitious.
- Built with help from Claude, an AI assistant.
