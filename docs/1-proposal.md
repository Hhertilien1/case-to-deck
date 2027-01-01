# Proposal

Written January 1, 2027.

## The problem

When an employee wants the company to pay for something, they write a business case: a page that explains
the cost, the benefit and the risk. Before the review meeting, someone turns that page into slides by hand.

That causes three problems:

- It takes time that could go to other work.
- A number can be copied wrong, and nobody notices until the meeting.
- When a number is missing from a slide, it's hard to tell why. Was it never in the page, or did it get lost on the way?

## The idea

Build a small tool that reads the page and drafts the slides. AI does the reading, because people write in
different ways. Ordinary code then checks the AI's work, because AI can state a wrong number with confidence.

## Who it is for

| Person | What they get |
| --- | --- |
| The employee who writes the page | A first draft of the slides without the copying |
| The person who prepares the review | A clear list of what is missing, and why |
| The person who decides | Numbers they can trace back to the page |

## What it will not do

- It won't approve anything. A person still makes the decision.
- It won't fill in a missing number with an estimate. It leaves a visible gap.
- It won't use real company data. Every case in this project is made up.

## How we will know it works

- It finds the facts in practice pages where the right answers are already written down.
- It never shows a number that isn't in the page.
- For every gap, it names the step that lost the fact.
