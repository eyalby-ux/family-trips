# QA phone checklist — Beta 0.9.8 (saved locally; not committed until the computer is connected)

Build: 0.9.8-4d8efe13 · Trip: QA Test Trip · Participants: אייל, פאולה, דניאל (3)

Run these on the phone, one at a time. Send me the result of each one.

## 1. C3 — second device / Editor (needs a second device)
1. On a second device (or a second signed-in Editor), open QA Test Trip → משחקים → המתחזה.
2. Check that the same game is there and can be continued (the game in progress shows "יש משחק באמצע").
Send me: same game visible on the second device (yes/no).

## 2. D3 — offline with the list used up
1. Turn on airplane mode.
2. Open המתחזה. The word list is used up, so "משחק נוסף" (or "משחק חדש") should show "המילים נגמרו. צריך חיבור כדי לבנות רשימה חדשה." and the button should be off.
Send me: the text shown, and whether the button is off (yes/no).

## 3. D4 — offline with a saved list: game plays normally
1. Stay in airplane mode.
2. The trip already has a saved list (a new one was built in the pane, 18 words left). Turn airplane mode on.
3. Start a game. It should play normally, and "רשימה חדשה" should be off with a note.
Send me: game started (yes/no), and whether "רשימה חדשה" is off with a note (yes/no).

## 4. D2 (finish) — the new list
The pane has read 1 word of the new list ("מפל"). The rest can be finished in the pane once the browser is reachable (tell me when).

## 5. B5 — 375×667 no-scroll check — DONE
PO phone 2026-12-15: PASS (logged as passed, no details, per PO rule). B3 and B7 also logged as passed by the PO.

## 6. A6 — no-list state (optional; this empties the list)
Only run if you want it. It needs the list to be empty: the list has 18 words left after D2, so this needs about 18 more games first.
Expected: on a trip with no list and online, the card says "עוד אין רשימת מילים" with "בניית רשימה"; offline with no list: "צריך חיבור כדי לבנות מילים" and "משחק חדש" is off.
