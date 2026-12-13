# Beta 0.9.7 — round 4 closure

Results: `QA_RESULTS_0_9_7_ROUND4_V2.md`, tested on `0.9.7-4984d72e` (the final 0.9.7 build, qa only; Production is still 0.9.6).

## Outcome
PASS: build id, turn order after removing and adding players (including the waiting turn), "מילה אחת" on the turn screen, shopping / packing / task jitter, story end-save-list-rename-delete, regression of 21 שאלות, פנטומימה, מזכיר לי, טריוויה, the Bingo photo and the offline strip.

## Finding 1 (Low): end screen total "1 מילים" — dispositioned by QA/PO for 0.9.8, no change to 0.9.7
Checked afterwards on the live build `0.9.7-4984d72e`: ending a one-word story shows the celebration screen as "1" with the label "מילה" and "נכנסה לסיפור, מתוך 3 שקיבלתם" (markup: `<span class="n">1</span><span>מילה</span>`), and the code in `endScreen` picks "מילה" / "נכנסה" for a total of 1. **I could not reproduce "1 מילים".** If the phone still shows it, the first thing to rule out is a cached older app version on the phone (clear the app's data or open in a private tab and compare the build id in Settings), and then a screenshot of the screen would settle it. Carried to 0.9.8 as agreed.

## Not tested (accepted open risks)
- A4b: no word returns in the same game (PO decided not to test). The rule is covered by unit tests; the live risk is only that nobody played 10+ turns.
- B1 (48 things per place) and B8 (10-board cap): skipped in round 1.
- Games-list label: PO decision, left as it is (the label stays inside each game).

## State
- 0.9.7 on qa: `0.9.7-4984d72e`, all gates green, pushed to `origin/version/V7`. Not promoted to Production; promotion is the PO's call.
- Test data on QA Test Trip: six saved stories, five players selected, no game in progress. (While checking finding 1 I resumed and then ended and deleted the story game that was still open on QA Test Trip; it was test data.)
