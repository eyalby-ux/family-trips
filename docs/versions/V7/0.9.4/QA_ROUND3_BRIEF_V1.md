# Beta 0.9.4 ניחוש הרגעים — QA round 3 brief

**Build to test:** `0.9.4-5b5524bd` on `https://qa--familytripz.netlify.app` (Settings → אודות shows `0.9.4`). qa only; Production runs `0.9.3.3-5cf52fda` and must not be touched or promoted. Needs 4 or more participants (the QA Test Trip has 5). Earlier docs: `QA_LIVE_TEST_REMAINING_V1.md` (the full flow), `QA_RESULTS_0_9_4_ROUND2.md`, `IMPLEMENTATION_REPORT_V1.md` (what was built, with the live results).

## What changed since round 2 (your requests P94-P3 to P94-P8, and F5)
| Id | Built as | Where to look |
|---|---|---|
| **P94-P3** | The turn timer turns **red from 0:10 down to 0:00** (first paint and every tick). | Play screen, scoreboard bar |
| **P94-P4** | In the manual-team list **the two א / ב buttons are kept**, and a **swipe on a participant's row also picks the team**: **right = א, left = ב** (the order of the buttons in the RTL row). Swiping toward the team they are already in changes nothing. Vertical scrolling must still work. | Game page → משתתפים/הגדרת משחק → "אני אבחר" |
| **P94-P5** | A **four-note fanfare** plays with the winner animation, for a winner only. **No sound on a tie.** | End of a game |
| **P94-P6** | The end screen headline on a tie reads **"ניצחון משותף!"**. The history row still reads "שתי הקבוצות · N:N". | End screen, history |
| **P94-P7** | The game page description now has the two round lines, each on its own line: "סיבוב אחד - לתאר את המשפט ללא שימוש במילים הספציפיות" and "סיבוב שני - תיאור המשפט במילה אחת בלבד". Only the description changed: the play-screen chips ("סיבוב 1 — בלי להגיד את המילים!") are unchanged. | Game page |
| **P94-P8** | Turn-start text: "שאר חברי הקבוצה מנחשים. הטיימר והמשפט הראשון יתחילו כשתלחצו "התחילו"." | Turn-start screen |
| **P94-F5** | The writing counter reads **"משפט 2 מתוך 5"** (number order fixed). | Writing screen |
| Item 6 | Covered by an automated test (80 mixed turns for 4 to 10 players). Not a live item. | n/a |

## Already checked by the developer on qa (desktop pane at 360px, simulated pointer events)
The description lines, the swipe (left to ב, right to א, right again stays א, a short vertical drag does not move anyone, the buttons still work), the turn-start text, and the timer turning red at 0:09. Do not spend time re-proving these on a desktop. Please do them on the real phone.

## To test on the real phone
1. **P94-P4 swipe, real touch:**
   - Swipe left and right on each row. The team changes to ב / א as above and the highlighted button follows.
   - Scroll the list with your thumb: a vertical drag must never change a team.
   - A diagonal drag must not change a team. A tap on א / ב still works.
   - Check that "שמירה" is enabled only when each team has at least two people.
2. **P94-P3 red timer:** start a turn and watch the last 10 seconds. The digits turn red at 0:10 and stay red to 0:00. After the turn ends the next turn-start screen shows the full time in white.
3. **P94-P5 fanfare:** finish a game with a winner. The fanfare plays together with the animation (the phone must not be on silent). Then finish a **tie** and confirm there is **no** fanfare, the animation says "ניצחון משותף!" and the end-screen headline says **"ניצחון משותף!"** (P94-P6). Check the history row for the tie says "שתי הקבוצות · N:N".
4. **P94-P1, again, together with P5:** at 0:00 the phone vibrates and beeps, and nothing happens before 0:00. Note whether the beep is audible. Vibration is not available on iPhone Safari: report the device and browser.
5. **P94-P7 / P94-P8:** read both screens and say if the wording is right. The two round lines should appear on separate lines on the game page. Also say whether the **chips on the play screen** ("סיבוב 1 — בלי להגיד את המילים!", "סיבוב 2 — מילה אחת בלבד!") should be changed to match your new round lines.
6. **P94-F5:** start a new writing session ("משחק חדש") and check "משפט 1 מתוך 5", "משפט 2 מתוך 5" and so on, in the right order. **"משחק חדש" will abandon the ready game on the trip.**
7. **Still open from earlier rounds** (only if not done yet): the winner animation twice, the setup rows and the manual-team list for sideways scrolling (the swipe makes this worth a second look: the list must never scroll horizontally).

## State of the QA Test Trip
A ready-to-play game is waiting at the turn-start screen: round 1, 0:0, team B (עמית) describing, 4 players, 30 seconds per turn, with the 15 sentences from an earlier game. Use "המשך משחק". The trip's saved settings are as the QA agent last left them (4 players, 3 sentences, 30 s). "משחק חדש" or "לשחק שוב עם המשפטים האלה" from the history replaces the game in progress after a confirm.

## Known limits, do not report as new
The turn timer is not saved across closing the app. The icon is the generic game icon. Firestore rules were not changed.

## Report back
For each numbered item: pass or fail, the build string, the device and browser, and for any failure the exact steps and a screenshot. Please also list any Hebrew wording you would change.
