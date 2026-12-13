# QA results — Beta 0.9.7, round 3

Build: 0.9.7-84778b7c (verified in Settings → אודות). Production: 0.9.6.
Trip used: QA Test Trip (participants אייל, פאולה, דניאל, עמית, עפרי). תאילנד 2027 was not touched.
Date: 2026-12-13.

## Results

| # | Test | Result | Who checked / note |
|---|---|---|---|
| R3-1 | Build label shows 0.9.7-84778b7c | PASS | QA, pane |
| R3-2 | Saved stories folded as "סיפורים קודמים (6)" | PASS | QA, pane |
| R3-3 | Unfolded list: titles and word counts | PASS | QA, pane |
| R3-4a | One word reads "מילה אחת נכנסה" (list and tick step) | PASS | QA, pane |
| R3-4b | Big total on a one-word story reads "1 / מילה נכנסה" | PASS | QA, pane |
| R3-4c | Turn screen total "יחד עד עכשיו" with one word | FAIL, Low (finding 2) | QA, pane |
| R3-5a | Participants row "N מתוך M משתתפים" | PASS | QA, pane |
| R3-5b | Picker opens: checkboxes, "בחירת כולם", count line, "שמירה" | PASS | QA, pane |
| R3-5c | Pick 3 of 5: only those 3 take turns | PASS | QA, pane (turns 1–4: עפרי, דניאל, אייל, עפרי) |
| R3-5d | Unticking a player mid-game skips them | PASS | QA, pane (דניאל no longer takes turns) |
| R3-5e | Mid-game change keeps the rotation fair | FAIL, Low (finding 1) | QA, pane (turn 5 went to עפרי again; אייל skipped) |
| R3-5f | End screen "4 תורות 3 משתתפים" | PASS | PO, phone |
| R3-6 | Untitled story: title pencil beside the title | PASS | QA, pane |
| R3-7 | Add a title and save it | PASS | QA, pane ("בדיקת כותרת QA") |
| A2 | Online start (pool built, story opens) | PASS | QA, pane |
| A4 | Swap: "כובע" → "אי", note shown, button gone | PASS | QA, pane |
| A4b | "No word returns in the same game" | PARTIAL | Needs many more turns |
| R3-R1 | 21 שאלות, פנטומימה, מזכיר לי, טריוויה load | PASS | QA, pane |
| R3-R2 | Offline strip ("אופליין — …" at top) | PASS | PO |
| R3-R3 | Bingo photos: take a photo on an empty square | PASS | PO |
| R3-R4 | Bingo photos: tap the filled square (options) | PASS | PO (options not listed; replace option not confirmed) |
| R3-R5 | Bingo photos: erase (asks first, photo removed) | PASS | PO |
| R3-R6 | Packing checkbox: tick (screen does not move) | PASS | PO |
| R3-R7 | Packing checkbox: untick (screen does not move) | PASS | PO |
| R3-R8 | Task checkbox: tick | PASS | PO |
| R3-R9 | Shopping checkbox: tick/untick | FAIL, Medium (finding 3) | PO, jitter, not every time |
| — | Look and feel | PASS | PO (no additional finding) |

## Findings

1. **Turn order after a mid-game change, Low. Disposition: fix in the next round.** After unticking דניאל mid-game (participants 3 → 2: אייל, עפרי), the story went from turn 4 (עפרי) straight to turn 5 (עפרי). אייל, still ticked, got no turn. Expected: the order repeats among the chosen players, so turn 5 belongs to אייל.

2. **Turn-screen wording, Low. Disposition: fix.** The total "יחד עד עכשיו" on the turn screen reads "1 מילים" when the story has one word. The tick step reads "מילה אחת" correctly.

3. **Shopping list jitter, Medium. Disposition: fix in the next round.** Ticking or unticking a shopping item makes the screen jitter, not every time. Packing and task ticks do not jitter.

## Notes

- The story on QA Test Trip is open at turn 5 (עפרי) with 2 players (אייל, עפרי).
- Title added to one untitled story ("בדיקת כותרת QA"). The other untitled story is still untitled.
- Not confirmed: the replace option on a filled Bingo square (step 2 passed without listing the options).
- Still open: A4b, "no word returns in the same game", needs more turns.
