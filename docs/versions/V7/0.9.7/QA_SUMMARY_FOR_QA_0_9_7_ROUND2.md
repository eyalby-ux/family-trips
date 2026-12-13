# QA summary — Beta 0.9.7, round 2

**Build to test: `0.9.7-b0004bd7`** (round 3; supersedes `0.9.7-db19b598`) on https://qa--familytripz.netlify.app (Production is still 0.9.6). Reload with the service worker cleared (or a private tab) and check the build id in Settings. Everything below is on qa only; nothing is promoted.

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

## Test data note
During diagnosis I created and deleted test stories on QA Test Trip and QA ציר זמן · 45 ימים. QA Test Trip now has no saved story and no game in progress; its word pool (about 63 words) is kept. The 45-day trip still holds two stories from earlier QA runs.

## Round 3 additions (build `0.9.7-b0004bd7`)
1. **Round 2 finding 1 (story title):** a pencil beside the title on a saved story opens the title field; "שמירה" closes it. Check: add a title to "סיפור בלי שם", reload, see it in the list; clear it, it returns to "סיפור בלי שם".
2. **PO request — no sync note online:** the "שינוי ממתין לסנכרון" strip no longer exists online (the floating version from `db19b598` is also gone). Only offline shows "אופליין — …" at the top. Check: tick / pack / toggle with the phone online: nothing appears at the top and nothing moves; turn the phone offline: the strip appears; back online: it disappears.
3. **PO request — earlier stories folded by default:** on the story game page "סיפורים קודמים (N)" is closed at first; tap the heading to open the list and again to close it. Check with 2+ saved stories: closed after opening the game, opens/closes, stays open when you open a story and come back, closed again after a reload; with no stories there is no chevron, only the empty-state line.
