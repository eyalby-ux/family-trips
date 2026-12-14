# QA brief — Beta 0.9.8 — המתחזה (The Imposter)

Build under test: **`0.9.8-4d8efe13`** on https://qa--familytripz.netlify.app (Production still runs 0.9.7). Test trip: **QA Test Trip**.

**State left for you:** 5 participants selected, no game in progress, a saved list of 19 word pairs (18 unused). Nobody can see the pairs in the app — that is the point. To test "the list runs out" you will need about 18 quick games (see D1), or ask for a fresh trip.

## What you need

- **One phone, 3 or more participants** (the trip has 5). Test with 3, 4 and 5 — the 5-player layout is where the screens are tightest.
- A trip **with hotels/activities** (QA Test Trip has some) so the word list can come from the trip. Build quality is judged by reading the *words as they come up in play*, not from a list (there is none on screen).
- **Offline:** a device where you can really turn the network off. Start the app online first so the list is saved.
- **A second device, or a second signed-in Editor** for resume.
- Each "build a list" uses **one of the 10 smart actions of the day** (shared with Trivia, the story words, 21 שאלות…). Two were spent during development today.

## Round A — the game page (frame 1)

- A1 The card "המתחזה" is in the games list: "3 ומעלה · 10–20 דקות". It appears under "הכול" and "בנסיעה", and — because the filter reads the first number of "10–20 דקות", as it does for 21 שאלות — also under "10 דקות". It does not appear under "לכולם" (that filter is for "כל המשפחה").
- A2 The page: description, "משתתפים" row, "כמה סבבים?" (1–10 and "בלי הגבלה"), "מאגר המילים של הטיול", "איך משחקים" (now four lines, the third is "סדר המשחק נקבע אקראית ע"י האפליקציה ונשאר קבוע בכל הסבבים; אחרי המילה האחרונה עוברים לגילוי"), "משחק חדש".
- A3 Tap the participants row: the shared "מי משחק?" screen. With 2 selected it says "בחרו לפחות שלושה משתתפים." and "שמירה" is off. With 3 it saves.
- A4 Laps: pick 5, leave the game, come back — 5 is still marked (remembered per trip). Default on a trip that never chose is 3.
- A5 The word-list card shows only a count ("N מתוך M נשארו"), **never a word**. Look at every screen of the game for any word from the list outside the private screens and the end — there should be none.
- A6 Trip with no list yet, online: card says "עוד אין רשימת מילים" + "בניית רשימה"; "משחק חדש" builds the list and starts. Offline with no list: "צריך חיבור כדי לבנות מילים" and "משחק חדש" is off.

## Round B — a full game

- B1 "משחק חדש" → the passing screen names the first player in the order of the participants list. The screen shows **nothing secret**.
- B2 "אני {שם}, הצגה" → the private screen. Everyone but one sees "המילה שלכם" + a word. **Exactly one** player sees "אתם המתחזה · הרמז" + a hint.
- B3 **Look-alike check (most important):** put the word screen and the hint screen side by side (two phones or two screenshots). They must be identical in layout, colour, size and button, so nobody can tell from across the table. Only the small label, the text and the sentence under it differ.
- B4 "הסתרה והעברה ל{הבא}" hides the secret and shows the next player's passing screen; after the last player the button says "הסתרה, ומתחילים את הסבב".
- B5 The word round is **minimal**: the chip "סבב 1 מתוך 3", "התור של" with the current name in large type, "ואחר כך: {שם}", then "הצצה למילה שלי", "הבא: {שם}" and "מוכנים? גלו מי המתחזה". **No order list and no instructions** on this screen. On a small phone (375×667) everything must be visible **without scrolling**. The order is drawn by the app; **play several games and check the imposter is sometimes first**. The same order repeats every lap (watch that "ואחר כך" always follows the same sequence). On the last word the card says "זו המילה האחרונה" and the button "זו המילה האחרונה, לגילוי".
- B6 "הצצה למילה שלי": pick your name → your private screen again (the imposter sees the hint again) → "הסתרה וחזרה לסבב" returns to the same turn.
- B7 After the last word of the last lap the app goes **straight to the reveal** ("אחרי 3 סבבים"). With "בלי הגבלה" it never ends by itself.
- B8 "מוכנים? גלו מי המתחזה" reveals early ("באמצע סבב 2").
- B9 Reveal → "כן, תפסנו": "ניצחון למשפחה!" + the shared celebration; "לא": "ניצחון למתחזה! ההסוואה של {שם} הצליחה." + celebration. Both screens show the imposter, the word and the hint. No score anywhere.
- B10 "משחק נוסף" starts a new game with the same people: a **new word** and a **new imposter** (play a few: the same person should not be the imposter twice in a row).
- B11 Play with 3 players, 1 lap: it ends after exactly 3 words.

## Round C — resume and safety

- C1 Close the app / reload in the middle of the **secret look** → the game page shows "יש משחק באמצע — מעבירים את הטלפון" with "להמשיך". It must land on the **passing** screen, never on someone's secret.
- C2 Reload during the word round → "סבב N מתוך M" → "להמשיך" returns to the same turn.
- C3 Second device / Editor: open the same trip — the same game is there to continue.
- C4 Start a new game while one is in progress → it asks "יש משחק באמצע. להתחיל משחק חדש? המשחק שבאמצע לא יישמר." Cancel keeps the game.
- C5 "רשימה חדשה" asks first ("להחליף את הרשימה?…"), mentions the daily action, and replaces the unused pairs.

## Round D — the list

- D1 Play until the list runs out: "משחק חדש" shows **"המילים נגמרו"**, "שיחקתם עם כל N המילים ברשימה…", "משתמש באחת מ-10 הפעולות החכמות של היום". "לא עכשיו" returns to the game page; "בניית רשימה חדשה" builds and starts a game.
- D2 Read the words of the new list as you play: **none of the earlier words should come back** (the last 120 are sent to the model).
- D3 Offline with the list used up: "המילים נגמרו. צריך חיבור כדי לבנות רשימה חדשה." and the button is off.
- D4 Offline with a saved list: the game starts and plays normally; "רשימה חדשה" is off with a note.
- D5 Quality: a word a child of 8 knows; a hint that is linked but **not** the word, a part of it or a synonym; nothing violent/scary; no private names. Note any word or hint that is wrong, too hard or too obvious, with the trip's destination.

## Please report

Anything where the word screen and the hint screen look different · any time a secret shows on a shared screen or after a reload · an imposter that is the same person every game · a wrong turn order or lap count · a missing "המילים נגמרו" · English text or Latin letters in a word or hint · the 5-player pass screen or the word round needing a scroll to reach the main button (the word round was made minimal precisely so it never does).

Known and accepted: the pairs are hidden in the UI but are plain data in the trip's database (readable by someone who inspects the data); a very fast burst of taps (faster than a person) can lose a step.
