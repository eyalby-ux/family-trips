# Kickoff — Beta 0.9.7: סיפור בהמשכים with trip words, and Bingo's new and saved boards

This is an authorized kickoff, to start **now**: `0.9.6` is on Production as `0.9.6-dbbed853` (2026-12-12), `qa` runs
the same build, and `origin/version/V7` is at `f36f07a` with nothing unpushed. `0.9.7` is one build and one QA round for two game upgrades, both designed by the
Product Owner on 2026-12-05 and approved on the canvas the same day.

**Attached (from the planning project):**
- `FAMILY_TRIPS_STORY_GAME_SCOPE_V1.md`: סיפור בהמשכים: decisions 1–7 (decision 4 changed: no winner), the planning
  defaults and the open questions, now decided.
- `FAMILY_TRIPS_BINGO_NEW_BOARDS_SCOPE_V1.md`: Bingo: decisions 1–5, the planning defaults, and the open question,
  now decided.
- `BINGO_NEW_ITEMS_DRAFT_V1.md`: the **32 new things for each of the 9 places**, approved by the Product Owner
  unchanged. Use them exactly as written and in that order.
- `MOCKUP_GAMES_0_9_7_STORY_BINGO_V1.html`: nine phone frames exported from the canvas. Frames 1–6 are סיפור
  בהמשכים and frames 7–9 are Bingo. Build against them. If something in the code makes a detail unworkable, say so
  in your report instead of changing it quietly.
- `MVP_DELIVERY_PLAN_CURRENT_STATE.md` (`V220`).

## 0. Before starting

- Copy this kickoff and its attachments into `docs/versions/V7/0.9.7/` and commit them, documentation only, before
  any code, with the plan at `docs/roadmap/MVP_DELIVERY_PLAN_CURRENT_STATE.md`.
- Checked by planning against the repository at `7cab69d` and re-checked at `f36f07a` (read only; unchanged):
  - `BUILTIN_GAMES` (`src/operational-data.js`): `game-road-story`, title "סיפור בהמשכים", `onTheGo:true`, a
    one-line free-form instruction, participants "כל המשפחה", not interactive.
  - `tripContextForGames(trip, items)` (`src/game-content-client.js`) sends only the destinations and the titles and
    locations of hotels and activities. `netlify/functions/game-content.mjs` holds `generate_trivia`,
    `generate_pantomime`, `generate_remind_me_start` and, since `0.9.6`, the three `twentyone_*` operations (with their own per-trip allowance
    of 10 games a day, which this release does not touch). The
    per-account shared pool of 10 a day is `consumeDailyQuota(user)` (`quota/{day}/{emailHash}`).
  - Pantomime's turn order is `actorOrder` (`src/games.js`). Trivia keeps a capped history in `askedQuestions`
    (`src/operational-data.js`). ניחוש הרגעים keeps finished sessions as a dated history on the game
    (`finalize()` in `src/guess-moments.js`).
  - The microphone from `0.9.6`: `speechSupported()` and `SPEECH_LANG` in `src/twenty-one.js`, and `tqToggleMic()`
    in `src/v5-app.js`.
  - The celebration is `winnerHtml({name, caption, big, animation})` in `src/winner-animation.js`.
  - Bingo (`src/bingo.js`): each place's `spots` is `pool(key, labels)` with 16 labels (ids `airport-1` …
    `airport-16`). A board is `game.boards[theme][participantId] = {layout, found}`, made by `ensureBoard()` and
    removed by `dropBoard()`, which also clears `game.celebratedLines[theme][participantId]`. Photo paths come from
    `bingoPhotoLocation(theme, participantId, spotId)` = `sources/bingo_{theme}_{participantId}/{spotId}.jpg`.
  - `deleteAllAttachments()` (`src/cloud-store.js`) sweeps Bingo photos from `game.boards` only.
    `admin-delete-account.mjs` sweeps by a `trips/` prefix.
- Push only when the Product Owner tells you to.

## Part A — סיפור בהמשכים (story scope; mockup frames 1–6)

### A1. The game page (frame 1)
- The game keeps its id `game-road-story` and becomes interactive. Replace its free-form card text with the game
  page.
- **"כמה מילים בכל תור?"**: 2, 3, 4 or 5 (default 3). The choice is fixed for the whole game (decision 2).
- **The word pool card:** "מאגר המילים של הטיול", how many words are in it, a few examples, and when it was built.
- **Players:** every active participant. The order is drawn at random for the first lap and then repeats (use the
  `actorOrder` pattern). There is no participant picker (decision 5).
- **"סיפורים קודמים":** finished stories, newest first. Each shows its title (or "סיפור בלי שם"), the date, the
  number of players and the family total ("22 מילים נכנסו"), or "בלי טקסט כתוב" when nothing was written.
- **"מתחילים סיפור".** If a story is in progress it resumes; starting a new one asks before abandoning it.

### A2. The word pool (decision 1; open questions 1–2, decided)
- Add a new kind, `generate_story_words`, in `game-content.mjs` beside Trivia and Pantomime. Give it the same auth,
  the same Owner-or-Editor check, structured output, audit, and the same small model. **It spends one call of the
  shared 10** (`consumeDailyQuota`), like Trivia. It does not use the `0.9.6` games allowance.
- Input: `tripContextForGames()` and the trip's recently used words.
- Output: about **60 short Hebrew words and phrases**:
  - places, foods, animals and culture at the destination;
  - the trip's own hotels and activities, shortened ("מקלט פילים", "רכבת לילה");
  - general travel words ("מזוודה", "דרכון", "מפה").
  - Rules for the words: family-friendly, easy for an eight-year-old to fit into a story, and no names of private
    people.
- The same call also returns **a few opening lines** ("פעם אחת, בשוק הלילה בצ'יאנג מאי, מצאנו מפה מוזרה…"). One is
  shown on the first turn as "רעיון לפתיחה (לא חובה)".
- **Keep the last pool on the trip** (with its opening lines), so a new game can start offline. With no pool and no
  connection, show "צריך חיבור כדי לבנות מילים".
- **No repeats within a game.** When fewer words are left than one turn needs, offer "מילים חדשות" (one more call) or
  "להתחיל את המאגר מחדש".
- Remember recently used words per trip (capped, like `askedQuestions`) and send them with the next build, so new
  pools differ.

### A3. A turn (frames 2 and 4)
- The heading reads "התור של {שם}". The first turn's subtitle reads "פותחים את הסיפור · תור 1".
- The turn's words are large chips.
- **"החלפת מילה", once per turn** (open question 1): the player taps it, then taps a word, which is replaced by
  another from the pool. Afterwards the screen says which word was swapped and that the swap is used up (frame 4).
- **The optional text box** ("לכתוב או להקליט משפט או שניים"):
  - typing or the **microphone**;
  - reuse the `0.9.6` speech-to-text (move it into a shared helper rather than copying it);
  - no microphone button where the browser has no recogniser.
- From the second turn on: **"הסיפור עד עכשיו"**, collapsed, holding whatever has been written so far.
- **"סיימתי — לתור הבא"**, with **no timer** (decision 6).
- The bottom line shows the family count ("יחד עד עכשיו: 14 מילים") and "סיום הסיפור".

### A4. Ticking the words (frame 3; decision 4 as changed)
- After "סיימתי", show "סמנו את המילים שנכנסו", with one large toggle per word, on the same phone.
- Ticked words **add to one family count**. There are **no per-player points and no winner**.
- Then show "העבירו את הטלפון ל{שם}" and a button "התור של {שם}".

### A5. The end and saved stories (frames 5–6; open question 3, decided)
- **"סיום הסיפור"** can be tapped at any time (decision 5). The end screen shows:
  - "כל הכבוד, כולם!";
  - the total ("22 מילים"), with "נכנסו לסיפור, מתוך 36 שקיבלתם";
  - the shared celebration (`winnerHtml` for the whole family, not one person);
  - **"שם לסיפור (לא חובה)"**;
  - the written story as one text.
- **The story is saved automatically** to "סיפורים קודמים", with its date, players, total, title and text. Keep a
  sensible cap and say what you chose.
- Buttons: "העתקה", "שיתוף" and "סיפור חדש".
- **A saved story** (frame 6) shows its total and players, the written parts joined into one text, **"שיתוף"** (the
  phone's share sheet, `navigator.share`, falling back to copying the text) and **"העתקה"**. It is text only. A
  note says that only what was written or recorded is kept. "מחיקת הסיפור" asks for confirmation first.
- **Resume:** a story in progress is stored on the trip and resumes after closing the app, on any device.

## Part B — Bingo: new and saved boards (Bingo scope; mockup frames 7–9)

### B1. The lists (decisions 1 and 4)
- Add the 32 approved things to each of the 9 places, exactly as written in `BINGO_NEW_ITEMS_DRAFT_V1.md` and in that
  order, so each place has 48.
- **The existing 16 keep their ids** (`airport-1` … `airport-16`). New ids continue from them (`airport-17` …
  `airport-48`), so current boards and photos stay valid with no migration.
- The three existing items that show a person stay as they are.

### B2. "לוח חדש" (decisions 2–3; frames 7–8)
- **"לוח חדש"** sits beside "איפוס" on each participant's own board for a place. It needs **no confirmation**,
  because nothing is lost.
- It moves the current board (finished or not, with its photos and its line celebrations) into that participant's
  **"לוחות קודמים"** for the place.
- It then deals **16 things this participant has not had at this place**, falling back to the least recently used.
- A message confirms it: "הלוח הקודם (12/16) נשמר בלוחות קודמים. 16 דברים חדשים למצוא!".
- Other participants are not affected.
- **"איפוס"** keeps its confirmation and its behaviour: a fresh start that deletes the photos.

### B3. Saved boards (frames 7 and 9; open question, decided)
- **"לוחות קודמים"** is shown **per participant only**, under that participant's board for the place, newest first.
  There is no family-wide view.
- Each row shows the date started and the date saved, and the count (9/16, or 16/16 with "בינגו!"). When there are no
  saved boards, the section is collapsed or hidden.
- **A saved board is view only.** Photos open large, and "בינגו!" shows when the board was full.
- "מחיקת הלוח והתמונות" asks for confirmation, then deletes the board and its photos.

### B4. Data and storage (planning defaults)
- Store saved boards beside the current one, e.g. `game.savedBoards[theme][participantId] = [{id, startedAt,
  savedAt, layout, found, celebratedLines}]`.
- Store the per-participant history of dealt spots for the "not had" rule.
- **Photo paths include the board for new boards**, e.g. `sources/bingo_{theme}_{participantId}_{boardId}/{spotId}.jpg`,
  so a second board never overwrites the first board's photos. The current board keeps its existing path.
- **Erase and delete:** extend `deleteAllAttachments()` to sweep the photos of saved boards as well. Confirm in your
  report that the account delete (the `trips/` prefix sweep) covers them too.
- **Size:** check that the one Bingo game document stays well under Firestore's 1 MB limit with many saved boards,
  and say whether a cap is needed.

## Quality gate and deployment

Add `tests/beta-0-9-7.mjs`, registered in `package.json`. Cover:

- **Story:**
  - the game page: words-per-turn choice, the pool card, previous stories;
  - the server kind with a mocked model, including that it spends the shared 10 and not the games allowance;
  - the pool kept on the trip and offline start; "צריך חיבור כדי לבנות מילים";
  - no repeats within a game, the low-pool offer, and recent words sent to the next build;
  - turn order;
  - the swap, once per turn;
  - ticking and the family count, with no per-player points;
  - the end screen, automatic saving, the title, copy and share (with the copy fallback), and deleting a story;
  - resume after reload, and the confirmation to abandon.
- **Bingo:**
  - 48 spots per place, with the first 16 ids unchanged;
  - "לוח חדש" saves the board with its photos and deals unseen spots, with the least-recently-used fallback;
  - other participants are untouched;
  - "איפוס" is unchanged;
  - the saved board view; deleting a saved board deletes its photos;
  - new photo paths include the board;
  - the trip erase sweeps saved boards' photos;
  - the document size check.
- Renders of frames 1–9.

Run the full gate (`npm run check`, the full suite and the production build). Deploy to `qa` as
**`0.9.7-<build-hash>`**, with the function. **Don't promote it to Production.** Write the implementation report, a
QA brief and a short summary for planning in `docs/versions/V7/0.9.7/`.

## Report back

- Commits and the build identifier, and how the function change was deployed and tested.
- Every new Hebrew string (the Product Owner reviews copy in QA).
- The caps you chose (saved stories, recent words, dealt-spot history, saved boards) and the Bingo document size you
  measured.
- Anything in the mockup or this prompt that didn't fit the code.
- What QA needs:
  - a phone with a microphone;
  - a trip with hotels and activities, for the word pool;
  - an offline start with a saved pool;
  - a participant with a finished Bingo board, to try "לוח חדש";
  - a second device or the Editor, to check that resume and saved boards sync.
