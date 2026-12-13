# QA summary — Beta 0.9.7, round 2

**Build to test: `0.9.7-4984d72e`** (round 3; supersedes `0.9.7-db19b598`) on https://qa--familytripz.netlify.app (Production is still 0.9.6). Reload with the service worker cleared (or a private tab) and check the build id in Settings. Everything below is on qa only; nothing is promoted.

## What changed since round 1 (`0.9.7-6861efed`)

| Round 1 finding | What was done | What to check |
|---|---|---|
| **A11 — saved stories not shown (bug)** | The "סיפורים קודמים" section is now **always** on the story game page: "סיפורים קודמים (N)" with the list, or "עוד אין סיפורים שמורים. סיפור שמסיימים נשמר כאן." when empty. **The loss itself is not fixed — I could not reproduce it** (see "Still open"). | End a story (phone and pane), go back to the game page: it is listed with title or "סיפור בלי שם", date, players, words. Reload / open on the second device: still there. |
| **Tick step jump (Low)** | Root cause found: after every save a "שינוי אחד ממתין לסנכרון" strip pushed the whole page down 36 px until the write finished, then back up. The strip now **floats over the top** instead of taking room. This is **app-wide**, so ticks, checks and toggles everywhere jump no longer. Also the story redraws before saving and keeps the scroll position. | On the tick step ("סמנו את המילים שנכנסו") tick and untick words on the phone: the screen must not move. Also try: a packing item, a task, a shopping item, a Trivia mark. The strip may flash over the top of the screen for a moment; that is intended. |
| **C — games list label (PO to decide)** | Not changed. On the games list **no game** has a start button on its card; "התחל משחק" / "המשך משחק" is inside the game. The round-1 brief was wrong about this. | PO decision: add the label to the list cards (for all games), or leave. |

Other things fixed after the first live check and already in round 1's build: the story game page back arrow, the Bingo toolbar ("לוח חדש" centred, "+" visible). Please confirm them on the phone once.

## Still open

1. **A story ended on QA Test Trip is missing (A11).** Not reproduced: a story ended in the pane, in a second browser tab (as a second device), after reload — it is always saved and listed. The ended story was seen missing on the phone *and* in the pane, so the data was lost, not just hidden. **Please send, if it happens again:** was the phone offline when the story was ended (or during that game)? Was the same story open on another device? Any "sync failed" message or "ממתין לסנכרון" indicator? Which trip name was on screen? A screenshot of the game page right after ending helps most. Until then I have not changed how stories are stored.
2. **Not tested in round 1 (PO skipped):** B1 (48 things per place), B8 (cap of 10 saved boards per participant per place; the 11th "לוח חדש" must refuse with a message and change nothing), A4 "no word returns in the same game", A2 online start, and the look and feel of each 0.9.7 screen.

## Regression glance for round 2
Packing / tasks / shopping checkboxes (the strip change touches every save), 21 שאלות, Trivia, Pantomime, מזכיר לי, Bingo photos (take, replace, erase) and the offline strip: turn the phone offline — "אופליין — …" should show at the top as before and stay there.

4. **One word reads "מילה אחת" (PO):** everywhere a count of words is shown (the list line, the game-in-progress card, "+N" on the tick step, "יחד עד עכשיו", the end and saved-story totals), 1 reads "מילה אחת נכנסה" / "מילה" and never "1 מילים". Check with the two one-word test stories ("הנחיתה שלא נגמרת", the second untitled one) and by ticking exactly one word.
5. **Choose who takes part in the story (PO):** on the story game page the "משתתפים" block is now a row ("N מתוך M משתתפים" and the names) that opens the same "מי משחק?" screen as the other games (checkboxes, "בחירת כולם", the line "N משתתפים — כל אחד בתורו, הסדר נקבע בהגרלה", at least one player, "שמירה"). Check: pick 3 of 5, save, start a story: only those 3 take turns (the order repeats among them), the end screen says "N תורות · 3 משתתפים", the saved story lists 3 participants; "בחירת כולם" returns to all. Unchecking a player in the middle of a game skips them from then on. Test it on the game page only (it does not change the trip's participants).

## Test data on QA Test Trip (added for round 3)
Six saved stories were created through the app so the folded list can be tested with a real list (all dated 13.12, 5 participants). The earlier single test story is gone.

| Title | Turns | Words in | Text |
|---|---|---|---|
| הפיל שאיבד את הדרכון | 2 | 3 | written |
| ארוחת ערב עם הנוף | 3 | 6 | written (3 paragraphs) |
| הרפתקה בג׳ונגל | 2 | 4 | written |
| הנחיתה שלא נגמרת | 1 | 1 | written |
| סיפור בלי שם (no title) | 1 | 1 | written |
| סיפור בלי שם (no title) | 2 | 3 | written |

Use them for: the folded list ("סיפורים קודמים (6)" closed after opening the game and after a reload), unfolding/folding, opening a story, adding a title with the pencil to one of the two untitled stories, sharing/copying, and deleting (delete a few; QA may delete all and make its own). No game is in progress and the word pool (63 words, words per turn 3) is unchanged. The 45-day trip still holds the two older stories from earlier QA runs.

The one-word stories show "מילה אחת נכנסה" (see item 4 above).

## Round 4 — what changed after round 3 (build `0.9.7-4984d72e`)
| Round 3 finding | Fix | What to check |
|---|---|---|
| 1. Turn order after a mid-game change (Low) | The next player is the next one after the previous turn's player who is still playing; nobody is skipped or repeated. A waiting turn of a player who was taken out moves on to the next player. | 3 players, play 3 turns, leave the game, take the second player out in the participants screen, resume: turn 4's player finishes, turn 5 goes to the third player (not the first again). Also: take out the player whose turn is waiting, resume: it is the next player's turn. |
| 2. "1 מילים" on the turn screen (Low) | "יחד עד עכשיו: מילה אחת". | One word in, next turn's screen. |
| 3. Shopping list jitter (Medium) | The page keeps its height after a tick (also packing and tasks). | On the phone scroll the shopping list to the bottom and tick / untick several items: the screen must not jump. |
Closed by the PO: the Bingo replace option on a filled square (PASS).
Still open from before: A4b (no word repeats in a game, needs many turns), B1 and B8, and the games-list label (PO decision).
Test data: QA Test Trip has QA's six stories (one titled "בדיקת כותרת QA"), all five players selected, no game in progress.
