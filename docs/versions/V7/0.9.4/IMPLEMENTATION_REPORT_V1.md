# Beta 0.9.4 — ניחוש הרגעים ("Guess the Moments") — implementation report

**Build:** `0.9.4-a0932a8a` on `qa` only (Production runs `0.9.3.3-5cf52fda`). Commit `a0932a8` on `version/V7`. Kickoff: `PROMPT_FOR_CLAUDE_CODE_0_9_4_GUESS_MOMENTS_KICKOFF_V1.md` (+ scope `V23`, mockup `v2`). Full gate green (syntax checks, all tests, production build); new suite `tests/beta-0-9-4.mjs` (12 tests, registered in `package.json`); `beta-0-9-3.mjs` pins updated for the new built-in. **Not promoted.**

## No AI / quota dependency (kickoff §0) — confirmed
The game imports nothing from the content pipeline: `src/guess-moments.js` has no network, generator or quota code (a test strips the comments and asserts it), and the screen block calls no generator, no `consumeDailyQuota`, no `fetch` (also asserted). The content is the participants' own writing.

## What was built
- **`src/guess-moments.js` (pure rules, every function returns a new session):** settings (3/5/8/10 sentences, 30/60/90/120 s), the 2–10-word check, team formation (random as even as possible; manual honoured; a broken manual split falls back to random), writing (add / progress derived by author / edit), `startPlay`, per-team describer cycles (random first lap, then the same order), the play actions (`markCorrect`, `skipSentence`, `removeSentence`, `endTurn`, `endRound`), the round 1 → 2 reset, winner, `finalize`.
- **Built-in entry `game-guess-moments`** (new id → pushed by push-if-missing, no backfill; a trip that has it keeps its sessions).
- **Screens (`v5-app.js`):** the game page (description, facts, setup rows, "משחק חדש" / "המשך …", "משחקים קודמים (N)"); the **setup sub-page "הגדרת משחק"** — the existing participants sub-page extended with sentences per participant, turn length and team split (random, or "אני אבחר": a two-column tap-to-assign list, valid only when everybody is in a team of at least two); the Stage 2 **"מי מחזיק/ה בטלפון?" picker** (a tile per participant with a live "n/m"), the privacy reminder, "כתיבת משפט חדש" (hidden when the quota is full) and "צפייה ועריכה של המשפטים שלי", the writing screen with a live counter, the review/edit screen (inline edit re-validated live); Stage 3 turn-start screen, play screen (live cumulative scoreboard bar with the countdown, round chip, the sentence, נכון! / דילוג, and the smaller הסרת המשפט / סיום הסיבוב behind `confirm()`), the end screen, the history list and the read-only result.
- The live word counter updates **without a re-render** (a delegated `input` listener), so the keyboard and the caret stay put.

## Disposition of the ten open points (kickoff §8)
1. **Minimum participants 4 — built as proposed** (setup refuses fewer; the game page disables "משחק חדש" with a hint).
2. **Defaults 5 sentences / 60 s — built as proposed.**
3. **Who goes first — random, built as proposed.**
4. **Order carries into round 2 — built as proposed.** Detail: when a round ends the turn ends with it and passes to the other team (and the team that just played moves to its next describer), so round 2 opens with the other team than the one that played last.
5. **"Play again" — always fresh, built as proposed.** "משחק חדש" starts a new Stage 2 (fresh sentences) using the game's saved settings (participants, counts, timer, teams shown in the rows); the sub-page is Stage 1.
6. **Hebrew copy — the mockup's copy, with changes:** the emoji were removed (the app uses its own icons); added labels the mockup lacked ("ביטול", "מישהו אחר מחזיק בטלפון", "המשך כתיבה" / "המשך משחק", "משחקים קודמים (N)", the confirm texts, the notifications "נגמר הזמן! התור עובר לקבוצה השנייה." and "סיבוב 2 מתחיל — כל המשפטים חוזרים, ועכשיו במילה אחת בלבד!"). `instructions`, `participants: '4 ומעלה'` and `duration: '20–30 דקות'` exactly as drafted. **Please review.**
7. **Icon — not picked:** the game uses the same generic game icon as every other game in the catalog (the app has no per-game icons); no new icon was added.
8. **Editing frozen at session start — built as proposed:** `editSentence` and `addSentence` refuse any session that is not in the writing stage, and the writing screens are unreachable once play begins.
9. **No cross-participant hint beyond each participant's own count — built as proposed.**
10. **Offline — confirmed:** nothing in play touches the network; the session is plain data saved after every action (the usual save / sync path uploads it when online). The **turn timer is not saved**: reopening mid-turn lands on that turn's start screen, with the sentence still in the pool.

## Deviations / things that did not match the documents
- **Data shape:** the kickoff says `activeSession` is `null` until Stage 2 completes. Sentences written during Stage 2 have to survive closing the app, so `activeSession` exists from the start of writing, with `stage: 'writing'` → `'playing'`; the session also snapshots the settings (`playerIds`, `sentencesPerPlayer`, `turnSeconds`, `teamAssignment`, `manualTeams`), and the game itself gained `manualTeams`. `sessions` is as specified (`id, playedAt, finishedAt, teamA, teamB, sentences, scores, winner`; `teamA` / `teamB` hold `ids` only).
- **The sentence on screen when a timer runs out** goes back into the pool at a random place (never to the front) so the other team does not get it immediately; **a skipped sentence** is likewise never put straight back to the front unless it is the only one left.
- Describer cycles: **random first lap, then the same order**, independent per team (Pantomime's rule); a team's index advances when its turn ends.
- Manual teams: the sub-page's "אני אבחר" shows a plain list of the picked participants with "א" / "ב" buttons; at game start the split is cleaned against who actually plays (people who left are dropped, unassigned ones join the smaller team; a team of fewer than two falls back to random).

## Examples from my own testing (`tests/beta-0-9-4.mjs`, printed)
- **Picker progress:** `a 2/3 · b 1/3 · c 0/3 · d 0/3` — derived from the sentence pool by author, no stored field.
- **Describer rotation:** team A `c d e c d e`, team B `b a b a b a` (first lap random, then repeating).
- **Round 1 → 2:** round 1 ended with 11 points (12 sentences, one removed); round 2's pool = **12 of 12** (reset to the full set), scores `{"A":0,"B":11}` carried into round 2; the first correct answer of round 2 adds to that score.
- **Timeout:** the turn passes to the other team, the pool keeps its size, scores are unchanged, the team that played moves to its next describer.
- **Winner animation:** the existing `fireWinner` is told `name: 'קבוצה א'` (a tie: `'קבוצה א · קבוצה ב'`, caption `'ניצחון משותף!'`), `big: true, times: WINNER_REPEATS`.

## Live check
`0.9.4-a0932a8a` is deployed to `qa` and its bundle is current, **but the browser pane's Google sign-in had expired, so the screens have not been clicked through live.** The rules are covered by behavioural tests and the wiring by source assertions; a live pass (the setup sub-page at 360px, the picker with two participants, a short round-1 → round-2 game, the timeout, the winner animation, the history) is still to be done once someone signs in.

## Notes for the Planning Agent
No scope or mockup content failed to check out against the source; the only gap was the `activeSession` timing above. The commit needs the usual `git push origin version/V7` from the Product Owner's machine.
