# Beta 0.9.7 — round 4 closure

Results: `QA_RESULTS_0_9_7_ROUND4_V2.md`, tested on `0.9.7-4984d72e` (the final 0.9.7 build, qa only; Production is still 0.9.6).

## Outcome
PASS: build id, turn order after removing and adding players (including the waiting turn), "מילה אחת" on the turn screen, shopping / packing / task jitter, story end-save-list-rename-delete, regression of 21 שאלות, פנטומימה, מזכיר לי, טריוויה, the Bingo photo and the offline strip.

## Finding 1 (Low): end screen total "1 מילים" — dispositioned by QA/PO for 0.9.8, no change to 0.9.7
**Located (confirmed with the PO's description "the celebration shows מילים 1"):** it is not the end screen's text, which already reads "1 / מילה" and "נכנסה לסיפור". It is the **celebration popup** (the confetti card "כל הכבוד, כולם!") that opens over the end screen: `src/v5-app.js` (`stEnd`) builds it with `name:\`${saved.total} מילים\``, so one word reads "1 מילים". Reproduced on `0.9.7-4984d72e` at phone size. The fix is one line (use `wordsCount(saved.total)` → "מילה אחת"); it is left for 0.9.8 as agreed. (An earlier version of this note said it could not be reproduced; that was wrong, only the screen text had been checked, not the popup.)

## Not tested (accepted open risks)
- A4b: no word returns in the same game (PO decided not to test). The rule is covered by unit tests; the live risk is only that nobody played 10+ turns.
- B1 (48 things per place) and B8 (10-board cap): skipped in round 1.
- Games-list label: PO decision, left as it is (the label stays inside each game).

## State
- 0.9.7 on qa: `0.9.7-4984d72e`, all gates green, pushed to `origin/version/V7`. Not promoted to Production; promotion is the PO's call.
- Test data on QA Test Trip: six saved stories, five players selected, no game in progress. (While checking finding 1 I resumed and then ended and deleted the story game that was still open on QA Test Trip; it was test data.)
