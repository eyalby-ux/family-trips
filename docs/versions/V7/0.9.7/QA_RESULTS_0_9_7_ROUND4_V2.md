# QA results — Beta 0.9.7, round 4

Build: 0.9.7-4984d72e (verified in Settings → אודות). Production: 0.9.6.
Trip used: QA Test Trip. תאילנד 2027 was not touched.
Date: 2026-12-13.

## Results

| # | Test | Result | Who checked / note |
|---|---|---|---|
| R4-0 | Build label shows 0.9.7-4984d72e | PASS | QA, pane |
| R4-1a | Turn order after removing players who are not waiting | PASS | QA, pane (5 → 3: אייל, עמית, עפרי; turns 2–4: עמית → אייל → עפרי; no repeats) |
| R4-1b | Removing the player whose turn is waiting | PASS | QA, pane (עמית unticked mid-game; the open tick step hands over to אייל) |
| R4-1c | Adding a player mid-game | PASS (partial) | QA, pane (עמית added back; joins the rotation; end-of-lap placement not distinguishable in a 3-player cycle) |
| R4-2 | One word on the turn screen reads "מילה אחת" | PASS | QA, pane (turn 2: "יחד עד עכשיו: מילה אחת") |
| R4-3 | Shopping list jitter fixed | PASS | PO, phone |
| R4-4 | Packing and task jitter fixed | PASS | PO, phone (scrolled to bottom, ticked several) |
| R4-5 | Story flow: end, save, list, rename, delete | PASS | PO, phone (end screen appeared; list shows the story "1 מילה נכנסה"; rename and delete with confirm) |
| R4-5b | End (celebration) screen total reads "1 מילים" | FAIL, Low (finding 1) | PO, phone |
| R4-6 | Regression: 21 שאלות, פנטומימה, מזכיר לי, טריוויה | PASS | QA, pane |
| R4-6b | Regression: Bingo photo on an empty square | PASS | PO, phone |
| R4-6c | Regression: offline strip | PASS | PO, phone (airplane mode) |
| A4b | "No word returns in the same game" | OPEN RISK | PO decided not to test (not a fail) |
| B1 / B8 | 48 things per place; 10-board cap | SKIPPED | PO, round 1 |
| — | Games-list label | PO DECISION | Left as it is; label stays inside each game |

## Findings

1. **End (celebration) screen total reads "1 מילים", Low. Disposition: fix as part of 0.9.8.** When the story has one word, the end screen prints the raw number. Expected "מילה אחת" or "מילה", as in round 4 item 2.

## Notes

- The story on QA Test Trip was ended on the phone (one word). It is listed in "סיפורים קודמים" and was renamed and then deleted on the phone.
- The other round 4 story on QA Test Trip is not affected.
