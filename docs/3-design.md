# Design

Written January 1, 2027. Updated January 2, 2027. This describes how the pieces fit together. Pieces marked "planned" aren't built yet.

The two tools have their own folders and don't depend on each other. What they share is the connection to
the AI and the check on its answers, because both need the same two things: a way to ask, and a way to make
sure the answer is backed by the original words.

# AI Opportunity Finder

## The path a task takes

```
 the person's words  -->  AI  -->  checker  -->  verdict, steps and plan
```

| Piece | File | Job | Status |
| --- | --- | --- | --- |
| Instructions | `src/finder/instructions.js` | The message sent to the AI | Built |
| The three steps | `src/finder/finder.js` | Builds the message, asks the AI, checks the answer | Built |
| Answer check | `src/finder/read-answer.js` | Keeps only what it can stand behind, and lists the rest | Built |
| Terminal command | `src/finder/cli.js` | Opens a task and shows the message | Built |
| AI connection | `src/shared/ask-ai.js` | Sends the message through the user's Claude account and gets the answer | Built |
| Source check | `src/shared/source-check.js` | Confirms that words and numbers really came from the person | Built |
| Web page | `index.html`, `src/page/` | A place to type the task and read the answer | Built |

## Decisions, and why

**Three labels instead of two.** "AI or person" leaves out a lot of work that needs neither. Adding up a column
is a job for plain code, which is free and gives the same answer every time.

**The verdict comes first.** Someone asked me why you'd build a tool when you can just ask an AI assistant.
Sometimes you shouldn't build one, so the finder has to be able to say that.

**No API key needed.** An API key is a paid password that lets code talk to an AI. I didn't want the project to
depend on one, so the AI runs on a private page hosted on claude.ai, through the account of whoever is
using it. The catch is that the AI only works on that page. The code on GitHub can be read and partly run from
the terminal, but it can't get AI answers by itself.

**Rules in code, not only in the instructions.** The AI is told not to make up numbers or hand out decisions,
but being told isn't a guarantee. So plain code checks the same rules again after the answer comes back.

**The AI is handed in from outside.** The finder doesn't know which AI it's talking to. That makes it possible
to test everything around the AI with a pretend one that always says the same thing.

**Missing details become questions.** If the person doesn't say how often a task happens, the finder asks. A
made-up number there would make the whole plan unreliable.

# Case to Deck

## The path a number takes

```
 the page  -->  reader  -->  checker  -->  slides
 (input)       (finds it)   (proves it)   (shows it)
```

If a number goes missing, it was lost at one of these steps. Keeping them separate is what makes it
possible to say which one.

## The pieces

| Piece | File | Job | Status |
| --- | --- | --- | --- |
| Fact list | `src/case-to-deck/facts.js` | Says which 16 facts to look for, and what each looks like | Built |
| Simple reader | `src/case-to-deck/rules-reader.js` | Finds facts on labelled lines | Built |
| Terminal command | `src/case-to-deck/cli.js` | Runs the simple reader and prints the result | Built |
| File opener | `src/case-to-deck/open-file.js` | Gets the words out of a Word or text file | Built |
| Instructions | `src/case-to-deck/instructions.js` | The message sent to the AI | Built |
| AI reader and checker | `src/case-to-deck/ai-reader.js` | Finds facts in full sentences, then confirms each one is really in the page | Built |
| Arithmetic check | `src/case-to-deck/check-sums.js` | Warns when the total, the payback period or the dates don't agree | Built |
| Slide template | `src/case-to-deck/slides.js` | Says which fact goes on which slide, and holds the colors | Built |
| Slide drawing | `src/case-to-deck/draw-slides.js` | Decides where everything sits, and works out the calculated numbers | Built |
| Web page | `index.html`, `src/page/deck-page.js`, `src/page/slide-view.js` | Shows the page and the slides side by side | Built |
| Tracer | `src/case-to-deck/trace.js` | Names the place that lost a fact | Built |
| PowerPoint maker | `src/case-to-deck/powerpoint.js` | Draws the same slides in a .pptx file | Built |

## Decisions, and why

**Two readers instead of one.** The simple reader is free, instant and gives the same answer every time, but
it needs neat labels. AI handles full sentences, but it costs money and can be wrong. Both give back the
same kind of answer, so the rest of the tool doesn't care which one was used.

**Every fact carries its quote.** A reader gives back the value and the line it came from. The checker can
then look for that line in the page, and a person can too.

**"Not found" is a real answer.** When there is no value, the reader gives back `null`, which is code for
"nothing". A gap on a slide is safer than a number nobody can explain.

**Table rows become labelled lines.** In a Word file, costs are usually in a table. A row with "Equipment" and
"$48,000" becomes "Equipment: $48,000", so both readers can understand it.

**The tracer searches on its own.** To tell "the page never said it" from "the reader missed it", the tracer looks
through the page again without the reader's answer. If it finds a line with the fact, the reader is to blame.

**One outside library.** Writing a PowerPoint file by hand would take longer than the rest of the tool. So that
part uses PptxGenJS, a free library kept in `lib/`. Everything else is written for this project.

**Fuller slides, without made-up content.** The first slides were correct but plain, with too much empty space. The
easy fix would be to have AI write more, but then nobody could trace it. So the space is filled with charts, a
timeline and simple arithmetic on facts that passed the check. Those numbers are labeled "calculated", and the
speaker notes show the working.

**One drawing for two places.** The page and the PowerPoint file are drawn from the same list, so they match.

**It warns, but never corrects.** When the costs don't add up, the tool can't know if the total is wrong or one
of the lines is. So it shows both numbers and leaves the choice to a person.

**Plain JavaScript.** I chose one language for the reading, the checking and the web page, because it needs
very little setup.

**The page starts empty.** The prototype always opened with an example already loaded. I wanted mine to open
blank, so a person uploads their own case, the way an employee would.

**No saved projects yet.** I left these out of the first version. Each download is its own file, so starting a
new case doesn't touch the last one.

## Known limits

- The simple reader only knows the labels in `src/case-to-deck/facts.js`. A new wording has to be added there.
- The simple reader can't read full sentences. That is the reason for the AI reader.
- Only Word (.docx) and text files open. A PDF has to be saved as one of those first.
- The slides have a place for 16 facts. A cost outside the four known lines isn't shown, and can set off the
  warning about the total.
- Checking that a number is in the page doesn't prove it is the right number for that slide. A person still
  has to look.
