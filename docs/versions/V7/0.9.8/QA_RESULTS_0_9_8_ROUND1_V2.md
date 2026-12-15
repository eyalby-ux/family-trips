# QA results — Beta 0.9.8 — round 1 (browser pane + PO phone checks)

Build: 0.9.8-4d8efe13 (Settings → אודות: "Beta 0.9.8 · בנייה 0.9.8-4d8efe13") — PASS
Trip: QA Test Trip. Participants: אייל, פאולה, דניאל (3 players for most games; 5 for the first game). PO allowed QA trip changes. תאילנד 2027 untouched.

## Round A — the game page
| Test | Result | Evidence |
|---|---|---|
| A1 Card in list; under "הכול" and "10"; not under "לכולם" | PASS | Pane |
| A2 Page text, laps 1–10 + בלי הגבלה, four-line "איך משחקים" | PASS | Pane |
| A3 Picker: 2 players → message and "שמירה" off; 3 players saves | PASS | Pane: "בחרו לפחות שלושה משתתפים." shown; saved as "3 נבחרו" |
| A4 Laps remembered after leaving | PASS | Pane: 5 kept after leaving and coming back |
| A5 Word list shows only a count | PASS | Pane (page) and PO phone (private screens: no word outside them) |
| A6 Trip with no list yet | PASS | Chrome, trip "QA מחיקת נתונים · בדיקה" (online): card "עוד אין רשימת מילים", "בניית רשימה" (matches expected). PO phone 2026-12-15 14:16–14:17, airplane mode on: card "עוד אין רשימת מילים" with "צריך חיבור כדי לבנות מילים" (matches expected); "משחק חדש" shown greyed out (looks disabled; tap not tested) |

## Round B — a full game
| Test | Result | Evidence |
|---|---|---|
| B1 Passing screen names the first player; nothing secret | PASS | PO phone: first player אייל, no word or hint |
| B2 Private screen; exactly one imposter ("אתם המתחזה · הרמז") | PASS | PO phone: imposter label on אייל's screen; others "המילה שלכם" |
| B3 Word and hint screens look the same | PASS | PO phone side by side; screenshots matched structure, colour, panel and button |
| B4 Hide and hand off; last player's button says "הסתרה, ומתחילים את הסבב" | PASS | PO phone: "הסתרה והעברה לפאולה" and last-player button |
| B5 Minimal word round; no order list; "התור של" with "ואחר כך" | PASS | PO phone 2026-12-15: logged as passed (PO "pass"). Earlier PO phone: "סבב 1 מתוך 5", "התור של פאולה", "ואחר כך: אייל", "הבא: אייל", "מוכנים? גלו מי המתחזה"; PO: no scroll needed |
| B6 "הצצה למילה שלי" → private screen → back to the same turn | PASS | PO phone: returned to "התור של פאולה" |
| B7 Ends after the last word of the last lap (reveal) | PASS | Pane, 3-lap game (3 players, 9 words): chip "סבב 1/2/3 מתוך 3" with the same turn order each lap; reveal after word 9 labelled "אחרי 3 סבבים". "בלי הגבלה" not run |
| B8 Reveal early | PASS | PO phone: "גלו מי המתחזה", subtitle "לפני הסבב הראשון", imposter, word, hint, both buttons |
| B9 "כן, תפסנו" → "ניצחון למשפחה!"; "לא" → "ניצחון למתחזה! ההסוואה של … הצליחה." | PASS (both branches) | PO phone: "לא" → "ניצחון למתחזה! ההסוואה של אייל הצליחה."; Pane: "כן, תפסנו" → "ניצחון למשפחה!" with imposter, word and hint; no score |
| B10 "משחק נוסף": new word, new imposter, not the same twice in a row | PASS | Game A (PO phone, "לא"): imposter אייל. Game B (PO phone, "משחק נוסף"): word "גלריה", אייל not imposter. Game C (Pane, 1 lap): imposter פאולה, word "קוף". Game D (Pane, "משחק נוסף"): word "כניסה", imposter אייל, not the same as game C |
| B11 One lap, 3 players: ends after exactly 3 words | PASS | Pane: 3 words, reveal "אחרי סבב אחד" |

## Round C — resume and safety
| Test | Result | Evidence |
|---|---|---|
| C1 Reload in the middle of the secret look → "להמשיך" lands on the passing screen | PASS | PO phone |
| C2 Reload during the word round → "להמשיך" returns to the same turn | PASS | PO phone: "סבב 1 מתוך 5", פאולה, same as before reload |
| C3 Second device / Editor | NOT RUN | Needs a second device |
| C4 New game while one is in progress: confirm text; Cancel keeps the game | PASS (both) | PO phone: confirm "יש משחק באמצע. להתחיל משחק חדש? המשחק שבאמצע לא יישמר."; after Cancel the game stayed |
| C5 "רשימה חדשה" asks first; Cancel keeps the list | PASS | PO: "pass" (PO said log without evidence from now on) |

## Round D — the list
| Test | Result | Evidence |
|---|---|---|
| D1 "המילים נגמרו" when all words are used | PASS | Pane: after 19 words used, "משחק נוסף" shows "המילים נגמרו", "שיחקתם עם כל 19 המילים ברשימה…", "משתמש באחת מ-10 הפעולות החכמות של היום", with "בניית רשימה חדשה" and "לא עכשיו" |
| D2 No earlier words come back in a new list | PARTIAL (PO accepted 2026-12-15) | Chrome (2026-12-15): new list of 20 played to 0 of 20. 15 words read and recorded, all distinct: מפל, פסל, נהר התמזה, קוקוס, מטרייה, קיאק, מכתש רמון, חתול, בריכה, גלגל ענק, פרח, הכותל, מגבת, פנס, טוק טוק. 5 words of the list were not captured because a tool timeout hid their screens (not a fail). No repeats seen among the 15 |
| D3 Offline with list used up | PASS | PO phone 2026-12-15 14:12 (airplane mode on, offline strip shown): list card "0 מתוך 20 נשארו", text "המילים נגמרו", "שיחקתם עם כל 20 המילים ברשימה…", "משתמש באחת מ-10 הפעולות החכמות של היום", note "המילים נגמרו. צריך חיבור כדי לבנות רשימה חדשה.", buttons "בניית רשימה חדשה" (looks disabled) and "לא עכשיו". Clear pass from the screenshot |
| D4 Offline with a saved list: plays normally | NOT RUN | Needs offline test on a device |
| D5 Word/hint quality | NOT RUN | Needs words from several games; PO to note any bad word |

## Added in the last run (pane)
- "בלי הגבלה" (unlimited laps): chip reads "סבב N" with no total; the game kept going through laps 1–4 with no reveal, and the reveal was ended by hand: PASS through 4 laps (not an endless run).
- B7 check repeated with 1 lap: "סבב 1 מתוך 1" → reveal after the 3rd word: PASS.
- List run-out: 7 games in a row used the remaining words (each game used one word, counts 8 → 7 → … → 0). D1 PASS. D2 partial (see above).
- The first game set to 3 laps applied: chip "סבב 1 מתוך 3", reveal "אחרי 3 סבבים". 

## Open items for the PO

- C3 (second device), A6, D1–D5 (list run-out and offline).
- Known open from 0.9.8 caveats: "ואחר כך:" wording and the unlimited-laps rule.


## Addendum 2026-12-15 (Chrome)
- D2 read via Chrome as above. List used up (0 of 20).
- D5 (word and hint quality): the 15 recorded words and hints look sensible (e.g. מטרייה/גשם, הכותל/תפילה, טוק טוק/גלגל). Nothing flagged. PO confirmed 2026-12-15 14:19: "its OK" → D5 PASS.
- B5, B3, B7 logged as passed by the PO on the phone (2026-12-15).

- 2026-12-15 14:20 PO: D2 PARTIAL accepted as is.
