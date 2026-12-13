# המתחזה (The Imposter) — scope (`0.9.8`)

**Document revision:** `V1` · 2026-12-13 · Status: **scoped; decisions taken; design canvas "0.9.8 · המתחזה"
(https://claude.ai/artifact/FmY1w9CTUra7c9im8vrcY9, nine frames) approved by the Product Owner 2026-12-13; kickoff
written (`PROMPT_FOR_CLAUDE_CODE_0_9_8_IMPOSTER_KICKOFF_V1.md`).**
The Product Owner described the game on 2026-12-13 and answered six questions one at a time.

## The game

A new built-in game, played on one phone that is passed around.

- **The words.** The app picks **a word connected to the trip** and **a second word linked to it in some way**. The
  second word is **a hint ("רמז")** to the first, and it should not be too obvious.
- **The secret look.** Each participant looks at the phone in turn.
  - Everyone sees **the word**.
  - **One participant, the imposter**, is told "אתם המתחזה" and sees **only the hint**.
- **The word round.** In turn, each participant says out loud **one word connected to the word**.
  - The imposter must blend in and work out the real word from what the others say.
  - Everyone else tries to work out who the imposter is.

## Decisions

1. **Participants: chosen as in the other games** (the existing participants row, `game.playerIds`). **At least 3.**
   Below 3, the start button is off and a short line says why.
2. **One imposter per game, chosen at random** by the app. The imposter is told so and sees the hint, never the
   word.
3. **No vote in the app** (question 1). The family talks it over and points at someone out loud. The app only has
   **"גלו מי המתחזה"**, which reveals the imposter, the word and the hint.
4. **The number of laps is chosen at the start of each game** (Product Owner, 2026-12-13, replacing the open-ended
   laps of question 2): **1 to 10, or "בלי הגבלה"**. A lap = every player says one word. The app shows whose turn it is
   and "סבב 2 מתוך 3". After the last word of the last lap it goes to "גלו מי המתחזה". With "בלי הגבלה" the laps go
   on until the family is ready. In every case the family can reveal earlier. Planning default: 3, and the app
   remembers the family's last choice.
5. **Who wins: catching the imposter is all that counts** (question 3).
   - Caught: the family wins.
   - Not caught: the imposter wins.
   - After the reveal the app asks **"תפסתם את המתחזה?"** (כן / לא) and shows the result.
     The canvas proposes neutral wording: **"ניצחון למשפחה!"** and **"ניצחון למתחזה!"**.
   - Whether the imposter guessed the word is for fun only and changes nothing.
6. **The words come from an AI pool built from the trip** (question 4).
   - One AI call, from the shared 10 a day, builds about **20 word-and-hint pairs** from:
     - the destination;
     - the trip's hotels and activities (`tripContextForGames()`, nothing private);
     - general travel words.
   - Examples: "מקלט פילים" with the hint "בוץ"; "רכבת לילה" with the hint "מיטה".
   - The pool is kept on the trip, so a game can also start offline. **No pair repeats until the pool runs out.**
   - **The list is never shown to anyone** (Product Owner, 2026-12-13). The app shows only how many pairs are left
     ("14 מתוך 20 נשארו"); a pair's word and hint appear only to the players during that game and at its reveal.
   - **When all the pairs are used,** the app says so and suggests building a new list: "המילים נגמרו", with
     "בניית רשימה חדשה" (one AI call). Offline: "המילים נגמרו. צריך חיבור כדי לבנות רשימה חדשה".
7. **No score** (question 5). Each game stands alone. The end screen shows only who the imposter was, the word, the
   hint and the result of that game. Nothing is recorded across games.
8. **The app picks the speaking order** (Product Owner, 2026-12-13), drawn at random each game; the same order repeats
   every lap and is shown on the round screen ("סדר האמירה"). **Anyone can start, the imposter too**, so starting first
   gives nothing away.
9. **Version `0.9.8`** (question 6): straight after `0.9.7` (סיפור בהמשכים + Bingo). **The Smart Packing List moves
   from `0.9.8` to `0.9.9`.**

## Planning defaults (not asked; confirm on the canvas)

- **The secret look screens:**
  - "העבירו את הטלפון ל{שם}";
  - the participant taps "הצגה" and sees either "המילה: מקלט פילים" or "אתם המתחזה · הרמז: בוץ";
  - then "הסתרה והעברה".
  - **Both screens look the same and are the same size**, so nobody can tell from across the table who is the
    imposter.
  - The order of the secret look is the order of the participants list.
- **Seeing it again:** a participant who forgot can look again from the word round ("הצצה למילה שלי": pick your
  name, then the same private screen).
- **The word round screen:** "התור של {שם}", the lap ("סבב 2 מתוך 3", or "סבב 2" without a limit), "הבא", and "גלו מי המתחזה". The words are said out loud
  only; the app does not record them.
- **The reveal:** who the imposter was, the word and the hint, then "תפסתם את המתחזה?" (כן / לא), then the result.
  The winning side gets the shared celebration (`winnerHtml`). Buttons: "משחק נוסף" (same players, a new pair and a
  new imposter) and "חזרה".
- **A new imposter each game**, drawn at random, trying not to repeat the last game's imposter (Pantomime's
  `lastActorId` rule).
- **Building a new list early:** a small "רשימה חדשה" link on the game page builds a new list before the old one runs
  out (it asks first, since it replaces the unused pairs). Recently used pairs are remembered per trip (capped, like
  Trivia's `askedQuestions`) and sent with the next build, so new lists differ. The stored list is hidden in the
  app but not encrypted in the synced data, like the 21 שאלות secret.
- **Offline with no pool yet:** "צריך חיבור כדי לבנות מילים".
- **The AI's rules for a pair:**
  - the word is something an eight-year-old knows;
  - the hint is linked to the word but broad enough to fit several words, so it is a real clue but not a giveaway;
  - the hint is never the word, part of it, or a synonym;
  - family-friendly, and no names of private people.
- **Resume:** a game in progress (players, imposter, pair, whose turn, lap) is stored on the trip and resumes after
  closing the app. The imposter is hidden in the UI until the reveal. Starting a new game asks before abandoning
  the current one.
- **Server:** a new `generate_imposter_pairs` kind in `game-content.mjs` beside Trivia, Pantomime and סיפור
  בהמשכים, with the same auth, Owner-or-Editor check, structured output, quota and audit.
- **The catalog card:** title "המתחזה", participants "3 ומעלה", duration "10–20 דקות", items "ללא ציוד", and
  `onTheGo:true`.

## Still open

1. The exact wording (reviewed on the canvas and in QA). The canvas proposes "ניצחון למשפחה!" / "ניצחון למתחזה!"
   instead of "ניצח/ה".
2. Whether more than one imposter should be possible with a big group (for example 2 imposters from 7 players).
   Not asked; one imposter for now.

## Next

1. ~~A design canvas~~ Drawn 2026-12-13 (nine frames: the game page, passing the phone, the word, the imposter's
   hint, the word round, the reveal, both results, the words used up); approved 2026-12-13.
2. ~~The `0.9.8` kickoff~~ Written 2026-12-13; to start after `0.9.7` is promoted.
