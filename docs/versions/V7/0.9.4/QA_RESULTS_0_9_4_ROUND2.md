# 0.9.4 — QA round 2 results and requests for the Development Agent

Date: 2026-11-23. Build tested: `0.9.4-f2e4d62f` on `qa` (not promoted; Production runs `0.9.3.3-5cf52fda`). The brief: `docs/versions/V7/0.9.4/QA_LIVE_TEST_REMAINING_V1.md`. Full log: `PO_DECISIONS_0_9_4.md` (same folder).

## Passed on the phone (round 2)

- Item 1, several phones at once: the writing sessions match on both phones, live updates are near-immediate, the same participant can be picked on two phones, and the total at "התחלת המשחק" equals participants × quota (5 × 5 = 25).
- Item 2, real phone: the writing screen keeps the keyboard and caret steady while the counter updates; the turn-start screen's scoreboard and נכון! / דילוג are one-thumb reachable; the screen lock for about 20 seconds leaves the countdown correct; the setup rows and manual-team list do not scroll sideways; the winner animation runs smoothly twice.
- Item 3, offline: a full turn works offline (נכון!, דילוג, timeout); reload offline and "המשך משחק" reopens the game; reconnecting syncs the state to a second device.
- Item 4, "סיום הסיבוב": round 1 moves to round 2; round 2 ends the game.
- Item 5, tie: the tie animation shows "ניצחון משותף!" and names both teams; the history row reads "שתי הקבוצות · 1:1".
- Item 7, closing the app mid-turn: passes.
- Item 8, frozen editing after the start: no route back to add or edit sentences.
- Item 9, regression: the participants sub-pages for Trivia, Bingo and Pantomime, the Bingo 3×3 place picker, and the game list with the new game once.
- P94-P1 (sound and vibration at time-up): in and working (PO).
- P94-P2 (view sentences, play again reusing saved sentences): accepted (PO).

## Developer to cover with an automated test

- Item 6, describer rotation over a longer game: each team cycles through its members once, then repeats the same order, and nobody is skipped. The PO will not check this live.

## Change requests to build

1. **P94-P3 — countdown in red.** In the last 10 seconds of the turn timer, the numbers show in red.
2. **P94-P4 — swipe to switch teams.** In the manual-team list, a swipe right or left moves a participant between team א and team ב, instead of the two buttons.
3. **P94-P5 — celebration sound.** Play a celebration sound with the winner animation, for a winner only, not a tie.
4. **P94-P6 — tie end-screen headline.** The end screen headline for a tie reads "ניצחון משותף!", to match the animation. It currently reads "שתי הקבוצות!".
5. **P94-P7 — intro copy, round descriptions.** Round one: "סיבוב אחד - לתאר את המשפט ללא שימוש במילים הספציפיות". Round two: "סיבוב שני - תיאור המשפט במילה אחת בלבד". Only these two lines change.
6. **P94-P8 — turn-start copy.** Replace "שאר הקבוצה מנחשים בקול. קבוצה ב — אפשר לא להקשיב. הטיימר והמשפט הראשון יתחילו כשתלחצו "התחילו"." with "שאר חברי הקבוצה מנחשים. הטיימר והמשפט הראשון יתחילו כשתלחצו "התחילו"."

## Finding

- **P94-F5 (Low) — sentence counter order.** The writing screen reads "משפט מ-5 2" (the number is on the wrong side of "מ-5"). It should read as the second of five. Fix in the next build; not blocking.

## Not run

- Item 6 live check (developer's automated test instead).
