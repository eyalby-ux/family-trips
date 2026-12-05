# Kickoff — Beta 0.9.6: smart 21 שאלות

This is an authorized kickoff, to start **now**: the hotel-voucher price fix is on Production (`0.9.5.5-74cdbcdd`) and
`qa` is free. Push `f19fc8e` (the fix's promotion record) first if the Product Owner has told you to. The Product Owner
designed this game one question at a time on 2026-12-03; the record is the attached `FAMILY_TRIPS_SMART_20_QUESTIONS_SCOPE_V1.md`, decisions 1–12. It turns the
built-in free-form game `game-20-questions` ("20 שאלות", with "מי אני" merged in since `0.9.1`) into a game the app
runs, renamed **"21 שאלות"**.

**Attached (from the planning project):**
- `FAMILY_TRIPS_SMART_20_QUESTIONS_SCOPE_V1.md`: the decisions, the planning defaults and what is still open.
- `MOCKUP_GAMES_21_QUESTIONS_V1.html`: seven phone frames exported from the design canvas. Row 1 is "האפליקציה
  עונה", row 2 "משתתף עונה". Build against them; if something in the code makes a detail unworkable, say so in your
  report instead of changing it quietly.
- `MVP_DELIVERY_PLAN_CURRENT_STATE.md` (`V216`).

## 0. Before starting

- Copy this kickoff and its attachments into `docs/versions/V7/0.9.6/` and commit them, documentation only, before
  any code, with the plan at `docs/roadmap/MVP_DELIVERY_PLAN_CURRENT_STATE.md`.
- Checked by planning against the repository at `90930b3` and re-checked at `f5aaf6d` (read only; unchanged):
  - `BUILTIN_GAMES` (`src/operational-data.js` ~14): `game-20-questions`, `onTheGo:true`, title "20 שאלות",
    `TWENTY_QUESTIONS_INSTRUCTIONS`, not `interactive`.
  - `netlify/functions/game-content.mjs`: `KINDS` holds `generate_trivia` and `generate_pantomime`;
    `generate_remind_me_start` is a single-call operation beside them. Every call spends `consumeDailyQuota(user)`
    (`_shared/smart-import-quota.mjs`): **per user**, default 10 a day (`FAMILYTRIPS_SMART_IMPORT_DAILY_QUOTA`), shared
    with Smart Import.
  - The winner animation is `src/winner-animation.js` (`winnerHtml()`, four animations), shared by the other games.
  - Nothing in `src/` uses the browser's speech recognition yet.
- Production runs `0.9.5.5-74cdbcdd` (the voucher fix, `74cdbcd`; origin at `74cdbcd`, `f19fc8e` unpushed when this was
  written). The hotel prompt in `netlify/functions/_shared/smart-import-schema.mjs` changed; don't touch it in this release. Push only when the
  Product Owner tells you to.

## 1. The game page (decisions 2, 8, 10–12; mockup frame 1)

- Rename the game **"21 שאלות"** (same id, `game-20-questions`) and make it interactive; its free-form card text is
  replaced by the two ways to play.
- **"מי עונה?"**: two choices, "האפליקציה עונה" (needs a connection; greyed with "צריך חיבור" when offline) and
  "משתתף עונה".
- **The category picker, like Bingo's place picker:** a 3×3 grid of 8 tiles plus **"קטגוריה משלכם"** (opens a text
  box). Tiles and icons (decision 12; simple line icons in the app's style, in a teal-soft circle):
  | Tile | Icon |
  |---|---|
  | דמויות דיסני ופיקסאר | magic wand |
  | גיבורי על | lightning bolt |
  | דמויות מסדרות וספרי ילדים | book |
  | חיות | paw print |
  | חיות ים | fish |
  | פירות וירקות | apple |
  | תופעות טבע | rainbow |
  | אתרים מפורסמים בעולם | globe |
  | קטגוריה משלכם | pencil |
  A line under the grid: "רוצים מפורסמים? כתבו ב"קטגוריה משלכם", למשל "זמרים ישראלים" או "כדורגלנים"." ("מפורסמים" was
  dropped as a tile, decision 11.)
- A tile shows the family's record for that category when there is one ("שיא: 9").
- A game in progress resumes after closing the app, on any device; starting another asks to abandon it.

## 2. "האפליקציה עונה" (decisions 1, 3–6; frames 2–4)

- **Picking the secret:** one AI call picks something in the category (or the family's own category), family-
  friendly; an unsuitable own category gets "בחרו קטגוריה אחרת". The app remembers the trip's recent secrets per
  category (capped, like Trivia's `askedQuestions`) and doesn't pick them again. The secret isn't shown until the end.
- **Asking:** a text box with a **microphone** (the browser's Hebrew speech-to-text fills the box to check before
  "שליחה"; no microphone where the browser has none) and **"שליחה"**. Each question is answered by the AI with
  **כן · לא · לפעמים · לא ידוע**, shown as a coloured chip; the list keeps every question and answer.
- **What counts:** 21 questions. A question that isn't yes/no ("מה הצבע שלו?"), or isn't about the secret, gets "זו
  לא שאלת כן/לא — נסחו מחדש" and doesn't count.
- **Guessing (decision 4):** "אני רוצה לנחש" at any time. Right (near-misses count: "סימבה", "סימבה ממלך האריות"):
  win at once. Wrong: "לא, זה לא מופאסה", and it costs a question. "אנחנו מוותרים" reveals and ends the game.
- **The end:** win (frame 3): the shared winner animation, "ניצחתם!", the secret and one line about it, the question
  it was guessed on, and the record for the category ("השוויתם את השיא…" / "שיא חדש!"). Loss (frame 4): "נגמרו
  השאלות", the secret revealed. Both offer "משחק נוסף באותה קטגוריה" and "קטגוריה אחרת". Names only, no pictures.
- **Everyone together:** one phone, no participant picker; the record belongs to the family (decision 5).

## 3. "משתתף עונה" (decisions 8–9; frames 5–7)

- **Who keeps the secret:** a list of the active participants (any of them); "תנו את הטלפון ל…".
- **The secret:** online, the AI picks it, as above. **Offline**, the chosen participant picks it alone: the private
  screen asks them to think of something in the category and, optionally, type it so the end can show it (skipped:
  the end asks "נועה, מה זה היה?"). An offline game uses no AI.
- **The private screen** ("רק לנועה", frame 6): the secret and one line about it (online), "זכרתי, הסתירו ונתחיל",
  and "סוד אחר" (online, a new pick).
- **Playing** (frame 7): the others ask aloud; the participant taps **כן / לא / לפעמים / לא ידוע** on four large
  buttons, each tap one question of 21, with a running tally and "ביטול הסימון האחרון". "ניחוש נכון!" wins, "ניחוש
  שגוי" costs a question, "הסוד (לנועה)" shows the secret again, "אנחנו מוותרים" reveals. Same end screens as section
  2.

## 4. The AI allowance (decision 3)

- **Its own count: 5 games a day per trip**, separate from the shared 10 calls (Smart Import, Trivia, Pantomime and
  the rest), so playing never blocks them. **A game = one secret picked**; the answers and guess checks inside a
  started game don't count again (cap them server-side at what one game can use, about 21 answers plus the guesses).
  "סוד אחר" counts as a new game. At the limit: "נגמרו המשחקים להיום — נסו מחר". Offline "משתתף עונה" games don't count.
- The existing counter is per user (`quota/{day}/{emailHash}`); this one is per trip. Say in your report how you
  keyed it, and how a second device or an Editor shares it.
- Use a small, fast model for answers and guess checks. New operations in `game-content.mjs` beside Trivia and
  Pantomime (for example: pick a secret, answer a question, check a guess), with the same auth and audit. The client
  sends the secret and the question history with each answer call; the secret is stored with the game in progress
  and not shown in the UI before the end.

## 5. Quality gate and deployment

Add `tests/beta-0-9-6.mjs`, registered in `package.json`:
- The rename and the game page: the two modes, the 3×3 grid and its tiles, the offline greying, the own-category
  box, a record on a tile.
- App answers (server calls stubbed): a counted question; a non-yes/no question not counted; a right guess wins; a
  wrong guess costs one; 21 used ends the game; "אנחנו מוותרים"; recent secrets not repeated; the record updates.
- The allowance: 5 games per trip a day; answers inside a game don't count; "סוד אחר" counts; offline participant
  games don't count; the shared 10 are untouched.
- Participant answers: the private screen; offline own secret typed and skipped; the four buttons and undo; wrong
  guess cost.
- Resume after reload; abandon on a new game.
- Renders of frames 1–7.

Run the full gate (`npm run check`, the full suite, the production build) and deploy to `qa` as
**`0.9.6-<build-hash>`**, with the function. **Don't promote it to Production.** Write the implementation report, a
QA brief and a short summary for planning in `docs/versions/V7/0.9.6/`.

## 6. Report back

- Commits and the build identifier; how the function change and the per-trip allowance were deployed and tested.
- Every new Hebrew string (the Product Owner reviews copy in QA).
- How the microphone behaves on Android Chrome and iPhone Safari (where it is or isn't offered).
- Anything in the mockup or this prompt that didn't fit the code.
- What QA needs: a phone with a microphone, a second device or the Editor account for the shared allowance, and an
  offline test of "משתתף עונה".
