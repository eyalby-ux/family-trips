# Beta 0.9.4 ניחוש הרגעים — what is left to live-test (for the QA agent)

**Build:** `0.9.4-cbc99515` on `https://qa--familytripz.netlify.app`. qa only; Production runs `0.9.3.3-5cf52fda` and must not be touched or promoted. Settings → אודות shows `0.9.4`. Needs 4 or more participants (the QA Test Trip has 5). Full flow, rules and known limits: `QA_AGENT_SUMMARY_V1.md`; developer report: `IMPLEMENTATION_REPORT_V1.md`.

## Already verified live by the developer (360px, desktop browser) — don't spend time re-proving these
Setup sub-page (3/5/8/10 sentences, four turn lengths, random and manual teams with validation, fewer than 4 blocked); the "מי מחזיק/ה בטלפון?" picker with per-person counts; writing (2–10 words, live counter, "הבא" disabled outside the range); review and inline edit; reload then "המשך כתיבה"; "התחלת המשחק"; the turn-start screen; the countdown; נכון! / דילוג / הסרת המשפט; the timeout at 0:00 passing the turn without touching pool or score; round 1 emptying and round 2 starting with the full pool reset and the score carried over; the end screen, the winner animation naming the team, history list and read-only result; the abandon confirm on "משחק חדש". Two bugs found and fixed (manual-team re-tick, "1 מילים" copy).

## Still untested — please cover these
1. **Two or more real phones writing at the same time** (highest risk). The game is one saved object, so check whether sentences survive concurrent saves. Phone A and phone B open the same trip and write their sentences at roughly the same moment, switching to the picker between sentences.
   - Pass: every phone's count in the picker converges to the right "n/m" on all phones, no sentence is lost or duplicated, and the total at "התחלת המשחק" equals participants × quota.
   - Also try: phone A writing while phone B is on the picker, and the same participant picked on two phones.
2. **Real phone** (390 and 360 px, portrait):
   - The keyboard and the caret stay put while the live counter updates (no re-render per keystroke).
   - The scoreboard bar, the big sentence and נכון! / דילוג are comfortable to hit with one thumb.
   - No horizontal scroll anywhere. Check RTL alignment of the setup rows and the manual-team list.
   - **Screen lock or app-switch mid-turn for about 20 s:** report whether the countdown is correct afterwards.
   - The winner animation runs smoothly twice.
3. **Offline.** Start a game while online, then turn the network off (airplane mode).
   - Pass: writing, the picker, the whole turn flow (נכון!, דילוג, timeout, round change) and the end all work without errors.
   - Reload while offline and tap "המשך משחק".
   - Reconnect and check that the state syncs to a second device. This one is the main point of the offline check.
4. **"סיום הסיבוב"** (the confirm dialog appears; "ביטול" changes nothing):
   - Pressed in round 1, it must start round 2 with the full pool reset and the score kept, and a notification "סיבוב 2 מתחיל…".
   - Pressed in round 2, it must end the game with the correct winner.
   - After a round ends, the next turn goes to the other team.
5. **A tie** (equal final scores). A simple way is a short game of 4 participants × 3 sentences where each team scores the same total, using נכון! and סיום הסיבוב.
   - The end screen says "ניצחון משותף!".
   - The animation names both teams ("קבוצה א · קבוצה ב").
   - The history row reads "שתי הקבוצות · N:N".
6. **Describer rotation over a longer game.** Over several turns each team cycles through all its members once, then repeats the same order, and nobody is skipped.
7. **Closing the app mid-turn** (not just reloading). It should reopen on that turn's start screen with the sentence still in the pool. This is by design: the timer is not saved.
8. **Frozen editing after the start.** Once play begins there is no way to reach add or edit for sentences, including via back navigation.
9. **Regression, shared code touched.**
   - The participants sub-page for Trivia, Bingo and Pantomime still saves and opens correctly.
   - The Bingo intro page 3×3 place picker still works.
   - The built-in game list shows the new game once and no other game lost its history.
10. **Hebrew copy review.** This is the planning draft with a few added labels. Read every screen and list wording you would change. Don't treat it as a bug if it is understandable.

## Current state of the QA Test Trip
One finished game is in the history. One unfinished writing session is left over, with 1 sentence by one participant. Use "המשך כתיבה", or "משחק חדש" and confirm the abandon prompt, to start clean. Settings are at the defaults: 5 sentences, דקה, random.

## Known limits — do not report as new
The turn timer is not saved across closing the app. The icon is the generic game icon. The Firestore rules were not changed in this version.

## Report back
Per item above: pass or fail, the build string, the device and browser, and for any failure the exact steps and a screenshot.
