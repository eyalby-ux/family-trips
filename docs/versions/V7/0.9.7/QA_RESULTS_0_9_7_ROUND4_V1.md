# QA results — Beta 0.9.7, round 4 (in progress)

Build: 0.9.7-4984d72e (verified in Settings → אודות). Production: 0.9.6.
Trip used: QA Test Trip. תאילנד 2027 was not touched.
Date: 2026-12-13.

## Results so far

| # | Test | Result | Who checked / note |
|---|---|---|---|
| R4-0 | Build label shows 0.9.7-4984d72e | PASS | QA, pane |
| R4-1a | Turn order after removing players who are not waiting | PASS | QA, pane (5 → 3: אייל, עמית, עפרי; turns 2–4: עמית → אייל → עפרי; no repeats) |
| R4-1b | Removing the player whose turn is waiting | PASS | QA, pane (עמית unticked mid-game; the open tick step hands over to אייל) |
| R4-1c | Adding a player mid-game | PASS (partial) | QA, pane (עמית added back; joins the rotation; end-of-lap placement not distinguishable in a 3-player cycle) |
| R4-2 | One word on the turn screen reads "מילה אחת" | PASS | QA, pane (turn 2: "יחד עד עכשיו: מילה אחת") |
| R4-3 | Shopping list jitter fixed (phone) | OPEN | PO, phone |
| R4-4 | Packing and task jitter fixed (phone) | OPEN | PO, phone |
| R4-5 | Story flow end to end (start, turns, end, save, rename, delete) | OPEN | PO, phone (the open story is still running on QA Test Trip) |
| R4-6 | Regression: 21 שאלות, Trivia, Pantomime, מזכיר לי, Bingo photos, offline strip | OPEN | PO (21 שאלות, Trivia, Pantomime, מזכיר לי passed in round 3 pane; photos and offline strip passed in round 3 on phone) |
| A4b | "No word returns in the same game" | OPEN RISK | PO decided not to test (2026-12-13 23:20). Not a fail. |
| B1 / B8 | 48 things per place; 10-board cap | SKIPPED | PO, round 1 |
| — | Games-list label ("התחל משחק") | PO DECISION | Not changed |

## Findings

None so far in round 4.

## Notes

- The story on QA Test Trip is open: tick step for עפרי, next עמית, 3 players (אייל, עמית, עפרי).
