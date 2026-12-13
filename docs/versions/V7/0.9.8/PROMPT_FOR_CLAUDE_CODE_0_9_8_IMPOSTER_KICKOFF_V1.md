# Kickoff — Beta 0.9.8: המתחזה (The Imposter), a new built-in game

This is an authorized kickoff. **Start it after `0.9.7` is promoted to Production.** At the time of writing, `0.9.7`
is in QA round 2 on `qa` as `0.9.7-db19b598`. If its QA is still running when you read this, ask the Product Owner
before you put anything else on `qa`.

The Product Owner designed this game on 2026-12-13, answering one question at a time, and approved the canvas the
same day. The Smart Packing List, which was `0.9.8`, is now `0.9.9`.

**Attached (from the planning project):**
- `FAMILY_TRIPS_IMPOSTER_GAME_SCOPE_V1.md`: the game, decisions 1–9, the planning defaults and what is still open.
- `MOCKUP_GAMES_0_9_8_IMPOSTER_V1.html`: nine phone frames exported from the canvas. Build against them. If something
  in the code makes a detail unworkable, say so in your report instead of changing it quietly.
- `MVP_DELIVERY_PLAN_CURRENT_STATE.md` (`V222`).

## 0. Before starting

- Copy this kickoff and its attachments into `docs/versions/V7/0.9.8/` and commit them, documentation only, before
  any code. Put the plan at `docs/roadmap/MVP_DELIVERY_PLAN_CURRENT_STATE.md`.
- Checked by planning against the repository at `a040a2a` (read only; `0.9.7` built, in QA, pushed):
  - `BUILTIN_GAMES` (`src/operational-data.js`) holds seven games. **המתחזה is a new one**, with a new id (for
    example `game-imposter`). An id that is missing from a trip's saved state is added by
    `normalizeOperationalState()`, so no migration is needed (as with Pantomime and ניחוש הרגעים).
  - Participants: `gamePlayers(participants, playerIds)` (`src/games.js`) and the existing participants row
    (`game.playerIds`).
  - The `0.9.7` pattern to follow for a trip word pool: `src/story.js` (pure rules, including the pool and
    `recentWords` capped at 120), `src/story-view.js` (the markup), and
    `netlify/functions/_shared/story-words.mjs` (the `generate_story_words` kind in `game-content.mjs`, which spends
    one of the shared 10). **Unlike the story pool, this list is never shown**: no examples on the game page.
  - Pantomime avoids repeating the actor through `pantomimeState` (`src/games.js`). Use the same idea for the
    imposter.
  - The celebration is `winnerHtml({name, caption, big, animation})` (`src/winner-animation.js`).
- Production runs `0.9.6-dbbed853` until `0.9.7` is promoted. Push only when the Product Owner tells you to.

## 1. The game page (decisions 1, 4, 6; frame 1)

- Add a new catalog card:
  - title "המתחזה";
  - participants "3 ומעלה";
  - duration "10–20 דקות";
  - items "ללא ציוד";
  - `onTheGo:true`;
  - interactive.
  - Use the text on frame 1 as the short description.
- **Participants:** the existing row. **At least 3.** Below 3, "משחק חדש" is off, with "צריך לפחות 3 משתתפים".
- **"כמה סבבים?":** 1 to 10, or "בלי הגבלה". The default is 3, and the app remembers the trip's last choice. A short
  line explains that in each lap everyone says one word and that the family can reveal earlier.
- **The word list card:**
  - "מאגר המילים של הטיול" and the count left ("14 מתוך 20 נשארו"), **never the words themselves**;
  - "רשימה חדשה", which asks first because it replaces the unused pairs;
  - with no list yet: build one (online), or "צריך חיבור כדי לבנות מילים" (offline).
- **"איך משחקים"**: three short lines, then **"משחק חדש"**.
- A game in progress resumes on any device. Starting another asks before abandoning it.

## 2. The word list (decision 6)

- Add a new kind, **`generate_imposter_pairs`**, in `game-content.mjs`, in its own `_shared/imposter-pairs.mjs`, like
  `story-words.mjs`. Use the same auth, Owner-or-Editor check, structured output, audit and small model.
  **It spends one call of the shared 10.**
- **Input:** `tripContextForGames()` and the trip's recently used pairs.
- **Output:** about **20 pairs `{word, hint}`**. Each word comes from one of:
  - the destination (places, food, animals, culture);
  - the trip's own hotels and activities, shortened ("מקלט פילים", "רכבת לילה");
  - general travel words.
- **Rules for the model:**
  - the word is something an eight-year-old knows;
  - the hint is linked to the word but broad enough to fit several words, so it is a real clue but not a giveaway
    ("מקלט פילים" → "בוץ", "רכבת לילה" → "מיטה");
  - the hint is never the word, part of it, or a synonym;
  - family-friendly, and no names of private people.
  - Also drop on the server any pair whose hint contains the word, or whose word contains the hint.
- **Kept on the trip,** so a game starts offline. A pair is used once. Remember recently used pairs (capped) and send
  them with the next build so new lists differ.
- **The list is hidden.** Nothing in the UI lists the pairs. A pair's word and hint show only on the private screens
  of that game and at its reveal. Like the 21 שאלות secret, it is hidden, not encrypted, in the synced data.
- **When every pair has been used** (frame 9): show "המילים נגמרו" and "בניית רשימה חדשה" (one call), plus "לא
  עכשיו". Offline: "המילים נגמרו. צריך חיבור כדי לבנות רשימה חדשה".

## 3. The secret look (decision 2; frames 2–4)

- At the start of a game:
  - take the next unused pair;
  - draw **one imposter** at random from the chosen players, avoiding last game's imposter when there is a choice;
  - draw **the speaking order** (decision 8).
- **Passing the phone** goes in the order of the participants list (frame 2): "העבירו את הטלפון ל{שם}", the list, and
  "אני {שם}, הצגה". Nothing secret is on this screen.
- **The private screen:**
  - Everyone except the imposter sees "המילה שלכם" and the word (frame 3).
  - The imposter sees "אתם המתחזה · הרמז" and the hint (frame 4).
  - **The two screens must look identical in layout, colour, size and button**, so nobody can tell from across the
    table.
  - "הסתרה והעברה ל{הבא}". After the last player: "הסתרה, ומתחילים את הסבב".
- **"הצצה למילה שלי"** on the word round: the player picks their name, then sees the same private screen again.

## 4. The word round (decisions 4 and 8; frame 5)

- Show:
  - "התור של {שם}";
  - "סבב 2 מתוך 3" (or "סבב 2" without a limit);
  - the next player;
  - **the speaking order the app drew**, numbered, with the current player highlighted.
- **Anyone can be first, the imposter too.** The same order repeats every lap.
- "הבא" moves to the next player. **After the last word of the last lap, the app goes to the reveal.** "מוכנים? גלו מי
  המתחזה" reveals at any time. With "בלי הגבלה" the laps continue until then.
- The words are said aloud only. The app does not record them.

## 5. The reveal and the result (decisions 3, 5, 7; frames 6–8)

- **The reveal** shows the imposter's name, the word and the hint, then **"תפסתם את המתחזה?"** with "כן, תפסנו" and
  "לא". There is no vote in the app.
- **The result:**
  - Caught: **"ניצחון למשפחה!"**.
  - Not caught: **"ניצחון למתחזה!"**.
  - Both play the shared celebration and show the imposter, word and hint.
  - Buttons: **"משחק נוסף"** (same players and laps, a new pair and a new imposter) and "חזרה".
- **No score** is kept across games.

## Quality gate and deployment

Add `tests/beta-0-9-8.mjs`, registered in `package.json`. Cover:

- **The game page:** the new card; at least 3 players; the laps choice (1–10, "בלי הגבלה", default 3, remembered);
  the count without the words; offline with and without a list.
- **The server kind** with a mocked model: it spends the shared 10; the rules on the pairs; the hint-contains-word
  filter; recent pairs sent.
- **The list:** a pair is used once; "המילים נגמרו" and building a new list; "רשימה חדשה" asks first; nothing in any
  rendered screen lists the pairs.
- **The game:** one imposter per game, not the same twice in a row when avoidable; the imposter sees only the hint;
  the word and imposter screens render with the same structure; passing order; the drawn speaking order, where the
  imposter can be first; the lap count; the automatic move to the reveal after the last lap, and revealing earlier;
  "הצצה למילה שלי".
- **The end:** the reveal, both results, "משחק נוסף".
- **Resume** after a reload, and the confirmation to abandon.
- Renders of frames 1–9.

Run the full gate (`npm run check`, the full suite and the production build). Deploy to `qa` as
**`0.9.8-<build-hash>`**, with the function. **Don't promote it to Production.** Write the implementation report, a
QA brief and a short summary for planning in `docs/versions/V7/0.9.8/`.

## Report back

- Commits and the build identifier, and how the function change was deployed and tested.
- Every new Hebrew string (the Product Owner reviews copy in QA).
- The caps you chose (list size, recent pairs) and an example list the model produced for the QA trip, so planning can
  judge the hints.
- Anything in the mockup or this prompt that didn't fit the code.
- What QA needs:
  - at least 3 participants on one phone;
  - a trip with hotels and activities, for the list;
  - an offline start with a saved list;
  - using up a list, to see "המילים נגמרו";
  - a second device or the Editor, for resume.
