# Implementation report — Beta 0.9.7 (סיפור בהמשכים + Bingo new and saved boards)

Branch `version/V7`. One build, one QA round. **On `qa` only — not promoted, not pushed.**

## Build and commits

| | |
|---|---|
| Build on qa | **`0.9.7-6861efed`** (qa deploys in order: `f6bf8973`, `10643d77`, `57e54097`, `ee32e9bf`, `f234a82f`, **`6861efed`** final) |
| Production | unchanged: `0.9.6-dbbed853` |
| Commits on top of `f36f07a` (0.9.6 promotion) | `682aee4` docs (kickoff, scopes, mockup, V220 plan) · `23c00c8` Part B Bingo · `f6bf897` Part A story · `10643d7` story words in Hebrew letters only, "תור 1" · `37b1213` docs · `57e5409`, `f234a82`, `6861efe` Bingo toolbar polish · `ee32e9b` story game back arrow |
| Gate | `npm run check` green: syntax checks, all suites, build. New suite `tests/beta-0-9-7.mjs` (24 tests), registered in `package.json` `scripts.test`; `scripts.check` also syntax-checks `src/bingo-view.js`, `src/story.js`, `src/story-view.js`, `netlify/functions/_shared/story-words.mjs`. |
| Version | `package.json` 0.9.6 → **0.9.7** (the build id must read `0.9.7-<hash>`). Older version pins (`beta-0-9-4-1`, `-5`, `-5-1…5-5`, `-6`) now also accept 0.9.7. |
| Live verification | `verify-site.mjs https://qa--familytripz.netlify.app`: 11/11 files identical to local `dist/`, build `0.9.7-10643d77`; `familytrips-game-content`, `-smart-import`, `-admin-delete-account` answer **401** unsigned. |

## Function: how it was deployed and tested

* New kind `generate_story_words` in the **existing** `familytrips-game-content` function (a sibling of `generate_trivia`; same auth, same Owner-or-Editor check via `authorize` + `registerOrVerifyTrip`, structured output, audit log, model `gpt-5.6-luna`, reasoning `low`, 4000 max tokens). Logic lives in `netlify/functions/_shared/story-words.mjs` (pure, mocked in tests); the handler wires it.
* **Quota: one call of the shared 10 a day per account** (`consumeDailyQuota`), exactly like Trivia. It does **not** touch the 21 שאלות per-trip games allowance (a test pins that the story path has no `consumeTripCounter` / `gameDailyLimit`). A trip without a destination is refused (`no_destination`, 400) **before** any quota is spent.
* Input: destinations, hotel/activity titles + locations (the same `tripContextForGames`), plus the recent words (capped 120). Output: ≤80 words (kept after cleaning; 24 minimum else `empty_generation` 502) and ≤4 opening lines. Server cleaning: trimmed, ≤30 characters and ≤4 parts per word, no duplicates, nothing from the recent list.
* Deployed with the site: `npx netlify deploy --alias qa --dir dist --no-build --site 72aed09d-…` (functions folder picked up).
* **Tested live on qa** (real call, QA account in the browser pane): pool of 64 words built from the trip, an opening line, two turns, swap, text, ticking, resume after leaving, end screen, auto-saved story, rename, open, delete. Also Bingo: "לוח חדש" on an empty board deals 16 new things without saving it.
* Found live and fixed in `10643d7`: the model returned a hotel title in Latin letters ("Bangkok Riverside") as a word → the prompt now requires Hebrew letters only. The QA trip had **no destination**, so the first build was (correctly) refused with `no_destination`; I added the destination "תאילנד" to the QA trip through the app form (QA data only).

## Fixes after the first live check (all on qa, in the final build)

* **Back arrow on the סיפור בהמשכים game page did nothing** (it carried an action that only redrew the page). It now routes to the games list like the other games; the turn/end/saved screens' arrows were fine.
* **Bingo toolbar:** "לוח חדש" is centred in the card with "איפוס" beside it, and the "+" on "לוח חדש" was invisible (drawn in the button's own colour), which made the label look off-centre; it is white now (measured: content offset 0 px).
* Both are covered by the suite (a render check for the back arrow; the CSS rules are pinned by the existing style checks).

## Part A — סיפור בהמשכים (frames 1–6)

Game id `game-road-story`, now `interactive:true`, record gets `story` (cleaned on every load by `normalizeStoryData`; a family's own rule text is kept, the old default text is replaced; favourite untouched). Everything is on the game record, so a story resumes on any device and an offline start works from the saved pool.

* Rules: `src/story.js` (pure, injectable random). Screens: `src/story-view.js` (frames 1–6). Glue: `src/v5-app.js` (`stAction`, `stStart`, `stMoreWords`, `stEnd`, mic, share).
* Words per turn 2/3/4/5 (default 3). Players: every active participant, order drawn once at random and repeated (Pantomime's pattern); a participant who left is skipped, one who joined plays at the end of the lap.
* No repeats within a game (swapped-out words count as used). When fewer words are left than a turn needs: "מילים חדשות" (one more call, merged into the pool) or "להתחיל את המאגר מחדש".
* Turn: optional text / microphone, once-per-turn swap, "סיימתי" → tick screen → one family count. No timer, no per-player points, no winner.
* End: shared celebration (`fireWinner`) only when ≥1 word went in; auto-saved to "סיפורים קודמים"; optional title typed on the end screen; copy / share (`navigator.share`, falls back to clipboard); saved story view is text only with "מחיקת הסיפור" (confirmation).
* Recent words: every dealt word of a finished or abandoned game (and before a rebuild) is remembered per trip, capped at 120, newest last, sent with the next build.

## Part B — Bingo (frames 7–9)

* 48 things per place (the 32 approved ones appended in order; ids `key-1…key-48`; the first 16 keep ids and labels; a test compares the 32 against the approved draft file).
* Dealing: 16 of 48, things this participant has not had first, then the least recently had (small sequence numbers in `game.dealtSpots`, ≈0.9 KB per place and participant).
* "לוח חדש" (no confirmation) saves the board with its photos and celebrations, deals a new one; "איפוס" keeps its confirmation and behaviour (now also deals from the 48 preferring unseen).
* "לוחות קודמים (N)" under the participant's own board, newest first, foldable; saved board is view-only (photos open large), "בינגו!" badge, "מחיקת הלוח והתמונות" with confirmation, deleting also removes the Storage and device photos.
* Photos: a new board's photos live under its id (`…/bingo_<theme>_<pid>_<boardId>/…`); the current pre-0.9.7 board keeps its old path; a photo still pending when "לוח חדש" is pressed is uploaded from the saved board. Trip erase and account delete sweep saved boards' photos (`gamePhotoPaths`; the account delete sweeps the whole `trips/` prefix).

## Caps chosen and measured sizes

| Cap | Value | Behaviour at the cap |
|---|---|---|
| Saved boards | **10 per participant per place, 120 per trip** | "לוח חדש" refuses with a message, never deletes anything silently |
| Dealt-spot history | the 48 numbers per place and participant (no growth) | — |
| Saved stories | **30** | the oldest is dropped when the 31st is saved (see deviations) |
| One saved story text | 5000 characters; one turn's text 500 | cut |
| Recent words | **120** per trip | oldest dropped |
| Pool | ≤80 words, ≤4 opening lines | — |

Measured (tests print them): **Bingo document at the caps (120 saved boards, 6 participants, 9 places): 528 KB**; one full saved board ≈ **4.0 KB**; Firestore's limit is 1 MB per document, the test asserts < 700 KB. **Story data at the caps** (30 stories × 5000 characters, a game in progress, 120 recent words): **346 KB** (Hebrew counts two bytes a letter).

## Every new Hebrew string

**Story page (frame 1):** סיפור בהמשכים · מספרים סיפור יחד, כל אחד בתורו. בכל תור האפליקציה נותנת מילים מהטיול שצריך להכניס לסיפור. (also the game's default instructions) · כמה מילים בכל תור? · מאגר המילים של הטיול · N מילים · נבנה היום / נבנה ב־D.M · מהיעד, מהמלונות ומהפעילויות. · עובד גם בלי חיבור. · עוד אין מאגר מילים · המאגר נבנה מהיעד, מהמלונות ומהפעילויות של הטיול כשמתחילים סיפור. · צריך חיבור כדי לבנות מילים · משתתפים · כל המשתתפים הפעילים: … הסדר נקבע בהגרלה. · אין עדיין משתתפים. הוסיפו משתתפים בהגדרות הטיול. · סיפורים קודמים · סיפור בלי שם · D.M · N משתתפים · N מילים נכנסו / בלי טקסט כתוב · מתחילים סיפור · בונים מילים לטיול… · יש סיפור באמצע · להמשיך.

**Turn (frames 2, 4):** התור של {שם} · פותחים את הסיפור · תור 1 · תור N · רעיון לפתיחה (לא חובה) · הסיפור עד עכשיו · המילים שלך לתור הזה · החלפת מילה · בחרו מילה להחלפה · (פעם אחת בתור) · “X” הוחלפה ב“Y”. ההחלפה של התור הזה נוצלה. · לכתוב או להקליט משפט או שניים · (לא חובה) · מה קרה בסיפור? · מה שנכתב נשמר כחלק מהסיפור. אפשר גם רק לספר בקול. · מקליטים… דברו, הטקסט יופיע בתיבה · הקלטה / עצירת ההקלטה · סיימתי — לתור הבא · מילים שנכנסו לסיפור: N · יחד עד עכשיו: N מילים · סיום הסיפור · נגמרו המילים במאגר · אפשר לבנות מילים חדשות לטיול, או להתחיל את המאגר מחדש (המילים יחזרו). · מילים חדשות · להתחיל את המאגר מחדש.

**Tick (frame 3):** סמנו את המילים שנכנסו · כולם מחליטים יחד: אילו מילים {שם} באמת הכניס לסיפור? · +N · מילים נכנסו לסיפור · העבירו את הטלפון ל{שם} · התור של {שם}.

**End and saved (frames 5, 6):** סוף הסיפור · תור 1 / N תורות · N משתתפים · כל הכבוד, כולם! · N מילים · נכנסו לסיפור, מתוך N שקיבלתם · שם לסיפור (לא חובה) · למשל: הפיל שאיבד את הדרכון · הסיפור נשמר ב“סיפורים קודמים”. · שיתוף · העתקה · סיפור חדש · לא נכתב טקסט — רק סיפרתם בקול. · סיפורים קודמים · D.M · רק מה שנכתב או הוקלט נשמר. תורות שסופרו רק בקול לא מופיעים כאן. · בלי טקסט כתוב · מחיקת הסיפור.

**Story messages / confirmations:** יש סיפור באמצע. להתחיל סיפור חדש? הסיפור שבאמצע לא יישמר. · הוסיפו משתתפים כדי לספר סיפור. · לא ניתן להתחיל סיפור. בדקו שיש משתתפים פעילים ומאגר מילים. · בניית המילים נכשלה. נסו שוב בעוד רגע. · עוד לא נכתב כלום ולא נסגרה אף מילה. לסגור את הסיפור בלי לשמור? · לסיים את הסיפור? · למחוק את הסיפור? אי אפשר לשחזר אותו. · הסיפור הועתק. · השיתוף לא זמין במכשיר הזה. הסיפור הועתק. · לא הצלחנו להעתיק. אפשר לסמן את הטקסט ולהעתיק ידנית. · אין הרשאה למיקרופון. אפשר להקליד. · לא הצלחנו לשמוע. נסו שוב או הקלידו. · לא ניתן להפעיל את המיקרופון. אפשר להקליד.

**Bingo (frames 7–9):** לוח חדש · איפוס (was "איפוס הלוח") · לוחות קודמים (N) · התחיל D.M · נשמר D.M · N/16 · בינגו! · לוח שמור · D.M · לצפייה בלבד · לחיצה על תמונה מגדילה אותה. את הלוח הזה כבר לא משחקים. · מחיקת הלוח והתמונות · לפני המחיקה תופיע שאלת אישור. אי אפשר לשחזר. · הלוח הקודם (N/16) נשמר בלוחות קודמים. 16 דברים חדשים למצוא! · 16 דברים חדשים למצוא! · יש כבר 10 לוחות שמורים {ב…} — מחקו לוח ישן ונסו שוב. · יש יותר מדי לוחות שמורים בטיול — מחקו לוח ישן ונסו שוב. · מחיקת לוח דורשת חיבור לאינטרנט — התמונות נמחקות גם מהענן. · למחוק את הלוח השמור (D.M) והתמונות שלו? אי אפשר לשחזר. · plus the 32 new Bingo items per place (in `BINGO_NEW_ITEMS_DRAFT_V1.md`, unchanged).

## Where the mockup / prompt did not fit the code — decisions to confirm

1. **Microphone helper not moved.** The kickoff said to reuse or move the 0.9.6 speech helper into a shared one. `tqToggleMic` is pinned by 0.9.6 source tests, so I left it alone and wrote a small story twin that uses the same `speechSupported` and `SPEECH_LANG` (`he-IL`). A shared helper is a trivial follow-up if wanted.
2. **"לוח חדש" on an empty board** (0 found) is **not saved** — only a new set of 16 is dealt (an empty board has nothing to keep and would eat the 10-per-place cap). Frame 8's message is shown only when a board was saved.
3. **Saved stories cap = 30; the 31st silently drops the oldest** (the kickoff said "cap to choose"). A refusal like Bingo's would block ending a story, so the oldest goes. Say if you prefer another rule.
4. **Two extra confirmations**: "סיום הסיפור" asks "לסיים את הסיפור?" (a mis-tap would end a game of several people), and ending a game before any turn closes asks before discarding.
5. The pool card has no "build a new pool" button (not in frame 1); a rebuild happens only through "מילים חדשות" when the words run out. A trip whose pool is stale keeps it.
6. A story game left via the phone's bottom bar (not the back arrow) may reopen on the end/saved screen of the last story; harmless (the story is saved) and cleared by the back arrow.
7. Version bumped to 0.9.7; old tests re-pinned deliberately: Bingo had 16 spots per place, the label "איפוס הלוח", and "other built-in games are untouched" (סיפור בהמשכים is now completed by the backfill).
8. The opening line sometimes reads slightly unnatural Hebrew (model output); it is optional on screen.

## What QA needs

* A **phone with a microphone** (Chrome on Android / Safari on iOS) to try dictation and the share sheet; desktop browsers without speech simply don't show the microphone.
* A trip **with a destination, hotels and activities** (the QA trip now has "תאילנד"; it has 4 hotels and 5 attractions). The first "מתחילים סיפור" spends one of the account's 10 daily calls.
* **Offline start with a saved pool**: build the pool once online, then airplane mode → "מתחילים סיפור" works; with no pool and no connection it says "צריך חיבור כדי לבנות מילים".
* A **participant with a finished Bingo board** (or at least a few photos) to check "לוח חדש" keeps photos, "בינגו!" shows, saved boards open view-only, and deletion removes photos. Bingo needs the phone camera.
* A **second device or an Editor** to check that a story in progress resumes and that saved stories / boards sync.
