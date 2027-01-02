# AI Opportunity Finder and Case to Deck

Two small tools that put AI to work on everyday office tasks, and keep a person in charge of the decisions.

| Tool | You give it | It gives you | Status |
| --- | --- | --- | --- |
| **AI Opportunity Finder** | A task at work, described in your own words | Which steps AI can do, which need a person, and whether it's worth building a tool | First version built |
| **Case to Deck** | A written business case | Draft review slides, with every number checked against the page | First version built |

The finder is the main tool. Case to Deck is a smaller, separate one, and each works without the other.

This is a demonstration project, not a product for public use.

## The AI Opportunity Finder

**The problem:** people hear that AI can help, but it's hard to look at your own job and say where.

Maria, a made-up employee, types:

> I read each business case, copy the numbers into slides, check that the total is right, then decide if it's
> ready for the boss.

This is the kind of answer it's built to give back:

| Step | Who should do it |
| --- | --- |
| Read each business case | AI can do this |
| Copy the numbers into slides | A tool can do this |
| Check that the total is right | A tool can do this, because adding up doesn't need AI |
| Decide if it's ready for the boss | Needs a person |

**Still to ask Maria:** how often does this happen, how many people do it, and how long does it take?

### Why not just ask an AI assistant?

Someone asked me this, and for a one-time job, that's the right answer. A tool makes sense when many people
repeat the same task, when every answer has to be checked the same way, or when private information is
involved. So the finder starts with a verdict, and "don't build a tool, just ask AI" is one of them.

## Case to Deck

**The problem:** someone copies numbers from a written business case into slides by hand. It's slow, and a
wrong or missing number is easy to overlook.

It looks for 16 facts, such as total cost and payback period. When a number isn't in the page, it says
**missing** instead of guessing:

```
Total investment        $49,500
Annual savings          MISSING
```

On the page, a person opens a Word file and gets draft slides beside the business case:

- Click any fact on a slide, and the line it came from lights up in the business case.
- If the costs don't add up to the stated total, a warning says so. The tool never changes the number.
- For every missing fact, it says where it got lost: it was never in the business case, the reader missed it, or
  the slides have no place for it.
- The last slide lists what still has to be settled before the review.
- The slides include charts and a timeline. Anything worked out from the facts is labeled "calculated".
- The slides download as a PowerPoint file, in a choice of four color sets. The speaker notes say where each fact
  came from and how each calculated number was worked out.
- "Try it without AI" runs a simpler reader, which shows what the AI adds.

## How both tools keep the AI honest

Plain code checks every answer before it's shown. In the finder:

- A step that doesn't quote the person's own words is held back.
- So is anything that uses a number the person never gave.
- A decision always goes to a person, even if the AI says otherwise.

In Case to Deck, a fact has to be in the line the AI quoted, and that line has to be in the business case.

Whatever gets held back is listed on the page, so nothing disappears quietly.

## How the AI runs

Both tools are on one private web page hosted on claude.ai. When someone presses the button, the AI runs
through the Claude account they're already signed in to, so there is no API key to buy or store. Outside that
page, the code still opens, but it can't get AI answers.

## My role

I'm Herby King Hertilien. I directed this project and made the product decisions:

- The project doesn't depend on a paid API key.
- The two tools stay separate, so each can be used and explained on its own.
- Pages start empty, so people bring their own work instead of landing on an example.
- Saved projects stay out of the first version. A downloaded file is enough to start with.
- It's written in plain JavaScript, to keep the setup small.
- Every file is commented, so anyone can open it and follow what it does.

I also tested the early Case to Deck prototype by hand, including a case with missing numbers, and ran the
first version on my own computer. I ran the finder's first test with the real AI, too. I used Claude, an AI assistant, to write most of the code, prototype
included, under my direction.

## Run it

You need [Node.js](https://nodejs.org) 20 or newer. There is nothing else to install.

| Command | What it does |
| --- | --- |
| `npm run page` | Opens the page at http://localhost:8080, without the AI |
| `npm run finder` | Shows the message the finder will send to the AI about Maria's task |
| `npm run deck` | Reads a practice business case and lists the facts it found |
| `npm test` | Runs the tests for Case to Deck |

## What is in each folder

| Folder | What it holds |
| --- | --- |
| `src/finder/` | The AI Opportunity Finder |
| `src/case-to-deck/` | Case to Deck |
| `src/shared/` | The AI connection and the source check |
| `index.html`, `src/page/` | The web page |
| `test/` | The tests |
| `lib/` | The one piece of outside code, a free library that writes PowerPoint files |
| `tasks/` | Made-up task descriptions for the finder |
| `cases/` | Made-up business cases for Case to Deck |
| `docs/` | [Proposal](docs/1-proposal.md), [requirements](docs/2-requirements.md), [design](docs/3-design.md) and [build log](docs/4-build-log.md) |

Every company, person and number in the examples is fictitious.
