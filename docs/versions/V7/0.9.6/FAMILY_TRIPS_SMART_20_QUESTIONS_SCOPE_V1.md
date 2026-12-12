# Smart 21 שאלות (formerly 20 שאלות) — scope (`0.9.6`)

**Document revision:** `V1` · 2026-12-03 · Status: **scoped, decisions taken; a mockup is next, then the kickoff.**
Decided by the Product Owner one question at a time (2026-12-03). Every answer is the recommended option except
the category list, which the Product Owner chose tile by tile and asked to plan now, with a picker like Bingo's.

## Why

Two built-in games are still free-form text cards that the app doesn't run: **20 שאלות** (with "מי אני" merged into
it since `0.9.1`, `P91-P2`) and **סיפור בהמשכים**. This document makes 20 שאלות a game the app plays: the family
picks a category, the app secretly picks something in it, and the family asks up to 21 yes/no questions that the
app answers, then guesses. סיפור בהמשכים follows later, in its own scope.

## Decisions

1. **The app answers** (not a player). Players ask; the app's AI answers each question. Needs a connection.
2. **Categories: a tile grid like Bingo's location picker** (icon + label, tap to start), plus a free-text tile.
   The tiles, as chosen by the Product Owner:
   | Tile | Examples of secrets |
   |---|---|
   | דמויות דיסני ופיקסאר | סימבה, אלסה, באז שנת אור, נמו |
   | גיבורי על | ספיידרמן, באטמן, וונדר וומן |
   | דמויות מסדרות וספרי ילדים | הרי פוטר, פו הדוב, פיפי גרביים ארוכות |
   | חיות | פיל, פנגווין, זיקית |
   | חיות ים | דולפין, כושית, צב ים |
   | פירות וירקות | מנגו, אננס, דוריאן |
   | תופעות טבע | קשת בענן, הר געש, מפל, מונסון |
   | אתרים מפורסמים בעולם | מגדל אייפל, הפירמידות, פסל החירות |
   | **קטגוריה משלכם** | opens a text box: any category ("כדורגלנים") |
   **"מפורסמים" was dropped later the same day (decision 11).** Not chosen: trip-destination tiles (places, food), countries, and the everyday group (objects, vehicles,
   professions, sports). The secret is always family-friendly; a free-text category that isn't gets "בחרו קטגוריה
   אחרת".
3. **Its own AI allowance: 10 games a day per trip (changed from 5 by the PO on 2026-12-12)**, separate from the shared 10 daily calls (Smart Import,
   Trivia, Pantomime and the rest), so playing never blocks them. A game = one secret picked; the answers and guesses
   inside a started game don't count again. At the limit: "נגמרו המשחקים להיום — נסו מחר". A small, fast model.
4. **A wrong guess costs a question.** Anyone can guess at any time ("אני רוצה לנחש"). Right: win at once and
   reveal. Wrong: "לא, זו לא מופאסה" and one of the 21 is used. Near-misses count as right ("סימבה", "סימבה
   ממלך האריות"). When all 21 are used, the app reveals the secret.
5. **Everyone together against the app.** One shared phone, no participant picker (as decided for 20 שאלות in
   `V18` of the games scope). A win plays the shared winner animation: "ניצחתם! סימבה · נוחש ב-13 שאלות". The family
   record per category (fewest questions) shows on the win screen and the category tile.
6. **Typing plus a microphone.** A text box, a microphone button (the phone's Hebrew speech-to-text fills the box
   to check before sending), and "שליחה". No microphone on phones that don't support it.
7. **Version `0.9.6`** (renumbered 2026-12-05: the Product Owner put both remaining games before the Smart Packing
   List, now `0.9.8`; סיפור בהמשכים is `0.9.7`). First recorded as `0.9.7`, after the Packing List.
8. **A second way to play: a participant answers** (Product Owner, 2026-12-03, with the design canvas
   "20 שאלות חכם · דפי המשחק"). On the game page, **"מי עונה?"**: "האפליקציה עונה" (decisions 1–6) or **"משתתף
   עונה"**. In the second, the family **selects one participant**; the app picks the secret and shows it only to
   them (pass the phone: "רק לנועה", then "זכרתי, הסתירו ונתחיל"). The others ask aloud; that participant taps
   כן / לא / לפעמים / לא ידוע, which counts down from 21; "ניחוש נכון!" wins, "ניחוש שגוי" costs a question;
   "ביטול הסימון האחרון" undoes a mis-tap; the secret can be shown again to that participant at any time. Same
   categories, win and reveal screens. Planning assumption: any active participant can be chosen.
9. **Where the secret comes from in "משתתף עונה"** (Product Owner, 2026-12-03): **the AI when there is a
   connection** (it counts as one of the 10 daily games), and **the answering participant chooses it alone when
   offline**. Planning defaults: offline, the "רק לנועה" screen asks her to think of something in the category and,
   optionally, type it, so the reveal can show it ("הסוד היה: …"); if she skips, the reveal says "נועה, מה זה היה?"
   and the win/loss works the same. An offline game uses no AI and doesn't count toward the 5. This makes "משתתף
   עונה" the way to play on a plane.
10. **The game is renamed "21 שאלות"** (Product Owner, 2026-12-03), to match its 21 questions. The built-in game keeps
    its id; only the title, the catalog row and the screens change. This document keeps its file name.
11. **"מפורסמים" is dropped** (Product Owner, 2026-12-03): 8 category tiles plus "קטגוריה משלכם", a 3×3 grid with
    "קטגוריה משלכם" as the ninth tile. It was the only tile about real people (a wrong yes/no about a living person;
    secrets the kids may not know); anyone can still type "זמרים ישראלים" or "כדורגלנים" as their own category. A
    line under the grid says so.
12. **Tile icons** (Product Owner, 2026-12-03, from the canvas "21 שאלות · אייקונים וקטגוריות", option A for every
    tile): דמויות דיסני ופיקסאר, a magic wand; גיבורי על, a lightning bolt; דמויות מסדרות וספרי ילדים, a book; חיות, a
    paw print; חיות ים, a fish; פירות וירקות, an apple; תופעות טבע, a rainbow; אתרים מפורסמים בעולם, a globe; קטגוריה
    משלכם, a pencil. Simple line icons in the app's existing style, in a teal-soft circle.

## Planning defaults (not asked; confirm on the mockup)

- **21 questions**, fixed. A "question" is a yes/no question the app answered, or a wrong guess.
- **Answers:** כן · לא · לפעמים · לא ידוע. A question that isn't yes/no ("מה הצבע שלו?") gets "זו לא שאלת כן/לא —
  נסחו מחדש" and **doesn't count**; the same for a question about something else entirely.
- **The play screen:** the category and "נשארו N שאלות" at the top; the questions so far, newest at the bottom, each
  with its answer as a coloured chip; the input row; "אני רוצה לנחש"; "אנחנו מוותרים" (reveals, counts as a loss).
- **The reveal** (win or loss): the secret's name, one line about it, "משחק נוסף" (same category) and "קטגוריה
  אחרת". Names only, no pictures.
- **No repeats:** the app remembers recent secrets per category for the trip (capped, like Trivia's
  `askedQuestions`) and doesn't pick them again.
- **Resume:** a game in progress is saved on the trip and resumes after closing the app, on any device; starting
  another category asks to abandon it.
- **Offline:** "האפליקציה עונה" is greyed with "צריך חיבור"; "משתתף עונה" works, with the participant choosing
  the secret (decision 9). The old card's free-form instructions are no longer needed as a fallback.
- **Server:** new operations in `game-content.mjs` beside Trivia and Pantomime (pick a secret; answer a question;
  check a guess), with the separate daily counter. The secret and the question history go to the answer call;
  the secret isn't shown in the UI until the reveal.
- **The game stays the built-in 20 שאלות game** (same id), now interactive; its card's free-form instructions are
  replaced by the two modes.

## Still open

4. The exact help text and the winner/loser copy (reviewed in QA).

## Next

1. The design canvas "21 שאלות חכם · דפי המשחק" (seven frames, both modes;
   https://claude.ai/artifact/K75J2VbHz1CVSTBnLsDjjt, private to the Product Owner) is up for review. The kickoff
   will attach an HTML export of it.
2. The `0.9.6` kickoff, after QA of `0.9.5.4`.
