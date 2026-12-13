# QA brief — Beta 0.9.7 (one round)

Build **`0.9.7-6861efed`** on https://qa--familytripz.netlify.app (Production is still 0.9.6). Use the QA trip "QA ציר זמן · 45 ימים" (it has the destination תאילנד, 4 hotels, 5 attractions, 4 participants). Reload with the service worker cleared (or open a private tab) so the build id reads `0.9.7-6861efed`.

You need: a phone with a microphone and camera, a second device (or an Editor account), and airplane mode for the offline checks. The first story start spends one of the account's 10 daily AI calls.

## A. סיפור בהמשכים (משחקים → סיפור בהמשכים)

0. **Back arrow** on the game page returns to the games list (fixed after the first live check).
1. **Game page.** Words per turn 2/3/4/5, default 3. "מאגר המילים של הטיול", "משתתפים" with the active participants and "הסדר נקבע בהגרלה". With no pool and no connection: "צריך חיבור כדי לבנות מילים" and the start button is disabled.
2. **Start (online).** "מתחילים סיפור" builds the pool (a few seconds) and opens "התור של {שם}" · "פותחים את הסיפור · תור 1" with an optional opening idea and the chosen number of words. Words are Hebrew, concrete, family-friendly; hotel/activity names appear in Hebrew letters.
3. **Order.** Close the game and start a new one a few times: the first player varies; inside one game the order repeats (A B C D A B…).
4. **Swap.** "החלפת מילה" once per turn: tap it, tap a word; the note says which word was replaced and the button disappears; next turn it is back. No word returns in the same game.
5. **Write / dictate.** Type; also tap the microphone (phone): the spoken sentence fills the box and is not sent by itself. Leave the field and come back: the text is kept.
6. **"סיימתי — לתור הבא"** → "סמנו את המילים שנכנסו": tick some words; "+N מילים נכנסו לסיפור"; "העבירו את הטלפון ל{שם הבא}". The count "יחד עד עכשיו: N מילים" is one family count — no points per player, no timer, no winner anywhere.
7. **"הסיפור עד עכשיו"** shows the written parts from turn 2 on.
8. **Resume.** Leave with the back arrow: the game page shows "יש סיפור באמצע" → "להמשיך". Do the same from the second device: it resumes at the same turn. "מתחילים סיפור" while one is open asks before replacing it.
9. **Run out of words.** Choose 5 words per turn and play ~13 turns (or tap through quickly): "נגמרו המילים במאגר" with "מילים חדשות" (one more call, needs a connection) and "להתחיל את המאגר מחדש".
10. **End.** "סיום הסיפור" → confirm → "סוף הסיפור": the shared celebration, "כל הכבוד, כולם!", "N מילים נכנסו לסיפור, מתוך M שקיבלתם", optional title (typed text is saved), the written story, "שיתוף" (phone share sheet; on a browser without it the text is copied), "העתקה", "סיפור חדש".
11. **Saved stories.** "סיפורים קודמים" lists them (title or "סיפור בלי שם", date, players, words / "בלי טקסט כתוב"), newest first; open one: text only; "מחיקת הסיפור" asks first. Check a story told only aloud (no text).
12. **Offline start.** Online once (pool exists), then airplane mode: "מתחילים סיפור" works and plays through.

## B. Bingo (משחקים → בינגו לפי מקום)

1. Every place now has **48 things** (the first 16 unchanged). Browse a place you have not played and one you have: an old board is still valid.
2. **"לוח חדש"** (a blue button in the middle of the card, "איפוס" beside it, the "+" visible; next to "איפוס") on a participant board with several photos: no confirmation; the toast "הלוח הקודם (N/16) נשמר בלוחות קודמים. 16 דברים חדשים למצוא!"; the new board has 16 things this participant has not had recently (press it several times and check variety). On an empty board it only deals again.
3. **"לוחות קודמים (N)"** under that participant's board: newest first, "התחיל … · נשמר …", "N/16", "בינגו!" for a full board; foldable. Only that participant's boards appear under their name.
4. **Saved board:** view only; tapping a photo enlarges it with no replace/erase; "מחיקת הלוח והתמונות" asks first, removes the photos (also from the cloud; offline it says it needs a connection).
5. **Photos:** take a photo on a new board; check it uploads; take a photo, go offline, press "לוח חדש", go online: the photo still uploads for the saved board.
6. **"איפוס"** still asks for confirmation and still deletes the photos.
7. **Second device:** the saved boards and the new board show there too.
8. **Cap:** after 10 saved boards for one participant in one place, "לוח חדש" says to delete an old one first and changes nothing.

## C. Regression glance
21 שאלות, Trivia, Pantomime, מזכיר לי, and the games list (cards open the game; the "התחל משחק" / "המשך משחק" label is inside the game); the rest of the app unchanged.
