# Design

Written January 1, 2027. This describes how the pieces fit together. Pieces marked "planned" aren't built yet.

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
| Fact list | `src/facts.js` | Says which 16 facts to look for, and what each looks like | Built |
| Simple reader | `src/readers/rules-reader.js` | Finds facts on labelled lines | Built |
| Terminal command | `src/cli.js` | Runs the reader and prints the result | Built |
| AI reader | to be added | Finds facts in full sentences | Planned |
| Checker | to be added | Confirms each fact is really in the page | Planned |
| Web page | to be added | Shows the page and the slides side by side | Planned |
| Tracer | to be added | Names the step that lost a fact | Planned |

## Decisions, and why

**Two readers instead of one.** The simple reader is free, instant and gives the same answer every time, but
it needs neat labels. AI handles full sentences, but it costs money and can be wrong. Both give back the
same kind of answer, so the rest of the tool doesn't care which one was used.

**Every fact carries its quote.** A reader gives back the value and the line it came from. The checker can
then look for that line in the page, and a person can too.

**"Not found" is a real answer.** When there is no value, the reader gives back `null`, which is code for
"nothing". A gap on a slide is safer than a number nobody can explain.

**Plain JavaScript.** I chose one language for the reading, the checking and the web page, because it needs
very little setup.

**The page starts empty.** The prototype always opened with an example already loaded. I wanted mine to open
blank, so a person uploads their own case, the way an employee would.

**No saved projects yet.** I left these out of the first version. Each download is its own file, so starting a
new case doesn't touch the last one.

## Known limits

- The simple reader only knows the labels in `src/facts.js`. A new wording has to be added there.
- It can't read full sentences. That is the reason for the AI reader.
- Checking that a number is in the page doesn't prove it is the right number for that slide. A person still
  has to look.
