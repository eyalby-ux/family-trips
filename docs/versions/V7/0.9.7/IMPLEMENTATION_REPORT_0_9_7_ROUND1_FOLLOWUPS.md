# Beta 0.9.7 — round 1 follow-ups

Response to `QA_RESULTS_0_9_7_ROUND1_V1.md` (tested on `0.9.7-6861efed`). New build on qa: **`0.9.7-092dd63a`** (commit `092dd63`). `npm run check` green. Not promoted, not pushed.

## Finding 1 — saved stories not shown (A11)

* **What I could and could not reproduce.** From the built-in pane, signed in as the owner, a story ended and saved on two trips ("QA ציר זמן · 45 ימים" and "QA Test Trip") is listed on the game page straight away **and after a full reload**, so saving and reading back from Firestore work. I could not reproduce a story that ends and then disappears.
* **Where the stories are.** The "QA ציר זמן · 45 ימים" trip holds two stories dated 13.12 that I did not create: one "בלי טקסט כתוב" and one "7 מילים נכנסו", both with 4 participants (that trip has דני, מיכל, נועה, איתי). "QA Test Trip" (5 participants: אייל, פאולה, דניאל, עמית, עפרי) holds **no** saved story and no game in progress, but it has a word pool built today. The turn order QA recorded in A3 (Dani, Noa, Itai, Michal) also belongs to the 4-participant trip. So the ended story was most likely saved on the 45-day trip while the results file names QA Test Trip. **QA: please confirm which trip was on screen when the story was ended and when the list was looked at.** If the story was really ended on QA Test Trip, I need the sequence (offline at that moment? a second device with the same story open?), because whole-story updates from a stale second device can overwrite each other (last writer wins), and I would then change how finished stories are stored.
* **Update (13.12):** the Product Owner confirmed the story was ended on **QA Test Trip**, so the finding stands: a story that was ended and saved there is gone. Still not reproduced. Additional checks on QA Test Trip: a story ended in one browser tab appears in the second tab (a stand-in for a second device) without any action, and a story left open in one tab and ended in the other leaves the first on the game page with the story listed. Nothing in the saving code (`saveStory` keeps the list; `stStart`, `stMoreWords`, abandon, tick, swap all keep `stories`) removes a saved story other than the explicit "מחיקת הסיפור". Open: the exact steps on the phone (offline at the time? a "sync failed" toast? which other device had the story open?). Until those are known I have not changed how stories are stored.
* **Fixed anyway (the entry was hard to find):** the "סיפורים קודמים" section used to be hidden while the list was empty, so a family that had not ended a story yet had no entry to look at. It is now **always on the game page**: "סיפורים קודמים (N)" with the list, or "עוד אין סיפורים שמורים. סיפור שמסיימים נשמר כאן." when there are none.
* The saved-stories list is on the game page only (not on the games list card or beside the title); that was the design in frame 1.

## Finding 3 — screen jump on the tick step

The whole screen is rebuilt on every tick, which let the page jump. Story actions that stay on the same screen (tick, swap, microphone, building words) now keep the scroll position; only actions that change screen go to the top. Measured in the pane at phone size with the page scrolled 150 px: after two ticks the scroll position and the confirm button's position did not move (150 px / 621 px before and after).

**Update (13.12, after the PO still saw the jump on the phone):** the first fix (keeping the scroll position) was not the cause. After every save the app shows the strip "שינוי אחד ממתין לסנכרון" in the page flow at the top; it pushed the whole screen down 36 px for as long as the write was in flight and then pulled it back up. On a phone the write takes longer, so it was visible; measured in the pane: the confirm button went 624 → 660 px and back. This is **app-wide**, not just the story: any tick, check or toggle (packing, tasks, shopping, Trivia marks, Bingo) saves and redraws, so all of them jumped. Fix in `0.9.7-db19b598`: the online write-in-flight strip now floats over the top (`position:fixed`) and no longer takes room; the offline strip ("אופליין…") stays in the page because it is long-lived. Measured after the fix: the story's tick step and the packing list's toggle keep the same position with the strip showing. Also in the story, the screen is now drawn before `save()`.

## Finding 2 — "התחל משחק" / "המשך משחק" on the games list

Not changed; waiting for the Product Owner's decision. What the code does: on the games list every game card is one button that opens the game (plus the favourite star) — no game, old or new, shows a start label there. The label ("התחל משחק" / "המשך משחק", rule in `src/games.js`) appears inside the game, which is what the PO sees. The 0.9.7 QA brief ("the games list now shows…") was wrong on this point. If the PO wants the label on the list cards, it is a small change for all games together.

## Tests

`tests/beta-0-9-7.mjs` (24 tests) now also pins: the always-present saved-stories section and its empty text, the scroll-keeping render helper. One time-dependent assertion ("נבנה היום") was made date-proof.

## QA data touched by me during diagnosis

I created and deleted one test story on each of QA Test Trip and QA ציר זמן · 45 ימים, and briefly set 5 words per turn on QA Test Trip (back to the default 3). Nothing else changed.
