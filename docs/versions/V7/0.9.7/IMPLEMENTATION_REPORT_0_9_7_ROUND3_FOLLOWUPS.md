# Beta 0.9.7 — round 3 response (build `0.9.7-4984d72e`, qa only)

Round 3 results: `QA_RESULTS_0_9_7_ROUND3_V2.md` (tested on `0.9.7-84778b7c`). Three findings, all fixed.

## Finding 1 (Low) — turn order after changing players mid-game → fixed
**Cause:** the next player was picked by counting turns (`(turn-1) % number of players`). Taking a player out changes the number, so the count lands on the wrong person (QA: 3 → 2 players after turn 4 gave turn 5 to the same player again).
**Fix:** the story now remembers who played the previous turn (`session.prev`) and hands the next turn to the next person after them, in the original order, who is still playing. Taking somebody out (or adding somebody, who joins at the end of the lap) can never skip or repeat a player. A story saved before this change (no `prev`) keeps the old rule until its next turn, then switches.
**Related gap found while testing it and fixed in the same build:** if the person whose turn was *already waiting* (dealt, nothing written yet) is taken out in the participants screen, that waiting turn goes to the next player instead of staying with them.
Verified live (3 players): turns פאולה / דניאל / אייל / פאולה; דניאל taken out during turn 4; turn 5 = אייל. Waiting turn of אייל, then אייל taken out → it became פאולה's.

## Finding 2 (Low) — "1 מילים" on the turn screen → fixed
The "יחד עד עכשיו" counter on the turn screen (turn 2 and later) was the one place still printing the raw number. It now reads "מילה אחת" (verified live after one word).

## Finding 3 (Medium) — shopping list jitter → fixed
**Cause (reproduced):** ticking a shopping item moves it into the folded "נרכש" section, so the page gets shorter. On a phone scrolled near the bottom the browser then clamps the scroll position and the whole screen jumps (measured: scroll 137 → 58 px, page 949 → 870 px). It only happens when the page is scrolled far enough, which is why it was "not every time". Packing and tasks use the same pattern; they were not reported but had the same weakness.
**Fix:** after a tick on the shopping, packing and task lists the page keeps its height until the screen changes (`keepPageHeight`, released by the next navigation), so the scroll position cannot be clamped. Verified live on the shopping list scrolled to the bottom: scroll stayed at 58 px on tick and untick. (The ticked row itself still leaves the list, by design.)

## Other round 3 notes
- Not confirmed by QA: the replace option on a filled Bingo square (the options were not listed in the test) and A4b (no word repeats in a game, needs many turns). Both stay on the list for the PO.
- QA's story on QA Test Trip was replaced by my live test and then ended; test games were removed, all five players are selected again, and QA's six stories (including "בדיקת כותרת QA") are in place.
