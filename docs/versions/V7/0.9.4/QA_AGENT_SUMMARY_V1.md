# Beta 0.9.4 — summary for the QA agent (ניחוש הרגעים)

**Build to test:** `0.9.4-a0932a8a` on `https://qa--familytripz.netlify.app` — qa only, **not** Production (Production runs `0.9.3.3-5cf52fda`). Settings → אודות shows `0.9.4`. Real phone, 360 and 390px; **needs at least 4 participants** (the QA Test Trip has 5). Report: `IMPLEMENTATION_REPORT_V1.md`; scope `V23`, mockup `v2` (10 frames). **No AI and no daily quota is used by this game.**
**Note:** the developer could not click through the screens live (the sign-in expired), so treat everything below as untested in a browser.

## Flow to check
1. **Game page** "ניחוש הרגעים" (4 ומעלה · 20–30 דקות): description, facts, four setup rows (משתתפים, משפטים לכל משתתף, זמן לכל תור, חלוקה לקבוצות), "משחק חדש". With fewer than 4 participants the button is disabled with a hint.
2. **Setup sub-page "הגדרת משחק":** participants; sentences per participant **3 / 5 / 8 / 10** (default 5); turn length **30 שנ' / דקה / דקה וחצי / 2 דק'** (default דקה); team split **חלוקה אקראית** or **אני אבחר** (a list with "א"/"ב" per participant — at least two per team, everybody assigned, or "שמירה" stays disabled); the summary line "N משתתפים · 5 משפטים לכל משתתף · 60 שניות לתור"; "שמירה" saves, the back arrow discards.
3. **"משחק חדש" → Stage 2, "מי מחזיק/ה בטלפון?":** a tile per participant with their own count (e.g. "2/5", "5/5 ✓"). Tap yourself: the reminder "ודאו ששאר המשתתפים לא מביטים במסך", then **כתיבת משפט חדש** (hidden when your quota is full) and **צפייה ועריכה של המשפטים שלי**. Nothing else opens before you choose yourself; nobody's sentences are shown to anyone else.
4. **Writing:** one sentence at a time, "משפט 3 מ-5", a live counter "5 מילים ✓ (2–10)"; "הבא" is disabled outside **2–10 words**; earlier sentences are never shown here. After your last one you return to your menu.
5. **Review / edit:** "המשפטים של <שם>", "רק את/ה יכולים לראות את המסך הזה · n מתוך m נכתבו"; the pencil opens an inline edit with the same live 2–10 rule; "סיום — העברת הטלפון" returns to the picker. Try **several phones at once** and **one phone passed in any order**.
6. When everybody has written their quota the picker shows **"התחלת המשחק"**. From then on **sentences cannot be edited or added**.
7. **Stage 3, a turn:** the scoreboard bar (קבוצה א / timer / קבוצה ב, cumulative), the round chip ("סיבוב 1 — בלי להגיד את המילים!"), the start screen "תורה של קבוצה א — <שם> מתאר/ת!" with the team members and "התחילו!" (starts the countdown and shows the first sentence). **נכון!** = +1 for the playing team and the sentence leaves this round's pool; **דילוג** = no score, it comes back later (either team can draw it); **הסרת המשפט** (confirm) = gone for this round only; **סיום הסיבוב** (confirm) = ends the round at once.
8. **Timer:** at 0:00 the turn passes to the other team (message "נגמר הזמן!"), the pool is not reset, that team's next describer is named; describers cycle per team (a random first lap, then the same order).
9. **Round 2:** when round 1's pool is empty (or you tap סיום הסיבוב) the pool resets to **every** sentence again, chip "סיבוב 2 — מילה אחת בלבד!" with the caption "אפשר להגיד רק מילה אחת כרמז"; the score carries on. Round 2 ending (pool empty or סיום הסיבוב) ends the game.
10. **End:** the winner animation (twice) names the **team** ("קבוצה א", or both on a tie, "ניצחון משותף!"); the end screen shows both scores and the teams.
11. **"משחקים קודמים (N)":** each finished game, newest first, with its date, "קבוצה א ניצחה · 18:15" (or "שתי הקבוצות · 10:10"); tap for a read-only result. **"משחק חדש"** always starts a fresh Stage 2; with an unfinished game it asks to abandon it (and does not save it to the history). **Close and reopen the app mid-game:** "המשך כתיבה" / "המשך משחק" resumes (mid-turn it returns to that turn's start screen).
12. **Offline:** turn the network off after starting; writing and play must work.

## Known limits — do not report as new
- The turn timer is not saved across closing the app. The Hebrew copy is the planning draft (a few labels were added); the icon is the generic game icon; there is no manual-team screen beyond the sub-page list.
