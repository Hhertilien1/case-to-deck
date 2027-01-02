# Practice cases

Five made-up business cases from an invented company, Larkspur Avionics. Each one tests something different.
No real company, person or number is used.

Each case comes in two forms with the same content: a Word file in `word/`, which is what an employee would
really send, and a plain text file here. The page and the terminal command can open both.

| Case | What it is about | What it tests |
| --- | --- | --- |
| `coating` | A station that inspects coated circuit boards | The easy one. Every fact is there, with the usual labels. |
| `kitting` | Mobile carts for cable assembly | **Missing facts.** Finance hasn't confirmed the savings, so savings and payback must stay blank. |
| `records` | Scanning paper build records | **Different wording.** It says "Yearly benefit" where others say "Annual savings". |
| `calibration` | Tracking when test equipment is due for a check | **A wrong total.** The cost lines add up to $71,500, but the page says $75,100. |
| `torque` | Connected torque tools | **Full sentences.** There are no labels, so this one needs AI. |

## What the simple reader finds today

| Case | Facts found |
| --- | --- |
| `coating` | 16 of 16 |
| `kitting` | 14 of 16, and the other two really aren't in the page |
| `records` | 16 of 16 |
| `calibration` | 16 of 16, with a warning on the page that the total is wrong |
| `torque` | 1 of 16 |

Try one yourself from the main project folder:

```
node src/cli.js cases/torque.txt
```
