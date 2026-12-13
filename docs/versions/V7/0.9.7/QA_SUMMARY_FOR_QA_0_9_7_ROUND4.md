# QA summary — Beta 0.9.7, round 4

**Build to test: `0.9.7-4984d72e`** on https://qa--familytripz.netlify.app (Production is still 0.9.6). Reload with the service worker cleared (or a private tab) and check the build id in Settings → אודות. Everything is on qa only; nothing is promoted.

## What changed since round 3 (`0.9.7-84778b7c`)

| Round 3 finding | What was done | How to check |
|---|---|---|
| **1. Turn order after a mid-game change (Low)** | The next player is now the next one after the previous turn's player who is still playing, so nobody is skipped or repeated. If the player whose turn is already waiting (nothing written yet) is taken out, that turn goes to the next player. | 3 players picked: play 3 turns (A, B, C). In turn 4 (A) leave the game, take B out in the participants screen, resume, finish the turn: **turn 5 is C** (not A again). Then take out the player whose turn is waiting and resume: it is the next player's turn. Adding a player in the middle: they join at the end of the lap. |
| **2. "1 מילים" on the turn screen (Low)** | "יחד עד עכשיו: מילה אחת". It was the one place still printing the raw number. | After exactly one word, look at the next turn's screen. |
| **3. Shopping list jitter (Medium)** | Cause reproduced: ticking an item moves it into the folded "נרכש" section, the page gets shorter, and on a phone scrolled near the bottom the browser clamps the scroll so the screen jumps (only when scrolled far enough, hence "not every time"). The page now keeps its height after a tick until you leave the screen. Same protection added to packing and task ticks. | On the phone open the shopping list, scroll to the bottom and tick / untick several items: the screen must not jump (the ticked row leaving the list is by design). Repeat on packing and tasks. |

## Already closed
Story title pencil, folded earlier-stories list, "מילה אחת" everywhere else, who takes part in the story, no sync note online (offline strip stays), Bingo replace option (PASS, PO), A2 online start, A4 swap.

## Still open
- **A4b:** "no word returns in the same game". Needs many turns in one game (e.g. 3 words per turn, 10+ turns, look for a repeated word).
- **B1** (48 things per place) and **B8** (cap of 10 saved boards per participant per place; the 11th "לוח חדש" must refuse with a message and change nothing): skipped earlier.
- **Games-list label** ("התחל משחק" on the list cards): PO decision.

## Regression glance
Packing / tasks / shopping checkboxes (they all changed in this round), the story flow end to end (start, turns, end, save, rename, delete, folded list), 21 שאלות, Trivia, Pantomime, מזכיר לי, Bingo photos, and the offline strip.

## Test data on QA Test Trip
QA's six saved stories are there (one titled "בדיקת כותרת QA", one untitled one-word story, one untitled), all five players are selected, no story game in progress, word pool of 63 words, words per turn 3. The shopping list has 3 unpurchased and 3 purchased items as before.

Full details of the fixes: `IMPLEMENTATION_REPORT_0_9_7_ROUND3_FOLLOWUPS.md`.
