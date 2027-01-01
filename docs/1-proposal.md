# Proposal

Written January 1, 2027. This covers two separate tools that share one project. The AI
Opportunity Finder is the main one, and Case to Deck is the smaller second one.

This is a demonstration, not a product for public use. It shows how AI can be put inside an everyday office
tool while a person keeps the decisions.

# Tool 1: AI Opportunity Finder

## The problem

People are told to use AI at work, but it's hard to look at your own job and see where it fits. So a company
can end up building a tool nobody needed, or trusting AI with a decision a person should make.

## The idea

An employee describes a task in their own words. The finder breaks it into steps and gives each one a label:

- **AI can do this:** reading, sorting or writing ordinary language
- **A tool can do this:** exact work like adding or counting, which plain code does better than AI
- **Needs a person:** decisions and approvals

It also asks about anything the person left out and drafts a one-page plan. The plan opens with a verdict:
build a tool, don't build one and just ask AI, or can't decide yet.

## Who it is for

| Person | What they get |
| --- | --- |
| The employee who does the task | A clear picture of what could be taken off their plate, and what stays theirs |
| The person who builds tools | A plan to start from, in the employee's own words |
| The person who decides what to fund | A reason to build it, or a reason not to |

## What it will not do

- It won't build the tool. It writes the plan.
- It won't hand a decision or an approval to AI.
- It won't guess how often a task happens or how long it takes. It asks.

## How we will know it works

- Its answers match what a person wrote down beforehand for each practice task.
- Every step it lists is backed by the employee's own words.
- It says "just ask AI" when a tool would be a waste.

# Tool 2: Case to Deck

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
- It won't use real company data. Every example in this project is made up.

## How we will know it works

- It finds the facts in practice pages where the right answers are already written down.
- It never shows a number that isn't in the page.
- For every gap, it names the step that lost the fact.
