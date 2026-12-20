# QA results - Release 1.3, round 3 (Imposter fixes), phone

Date: 19–20 Dec 2026.
Build: qa `1.3-7f6baacd` (Settings → אודות confirmed in the browser pane on 19 Dec).
Device: Android phone, portrait, one tester, one device.
Trip: "טיול חדש" (10–16 Dec 2026), QA data only. Participants renamed for the test: Alpha, Bravo, Charlie, Delta (the Delta name was changed to a long name for one step and then restored).
Not touched: תאילנד 2027, אתונה - יולי 2027.
Production not touched. No app code changed. Nothing pushed or promoted.
Status: this file was written from the chat log. It is not yet committed to the repo; the QA results file in the repo will be updated when the repo is connected.

## Imposter (round 3 checks)

| Step | Check | Result |
|---|---|---|
| 1 | Browser: Settings → אודות shows build 1.3-7f6baacd | PASS |
| 2 | Browser: setup shows "עם רמז" / "בלי רמז" and both helper texts; title bigger and bold | PASS |
| 3 | Phone: no-clue game, reveal list shows the four names; imposter card (Bravo) | PASS |
| 4 | Phone: no-clue game, first speaker is not the imposter (Charlie first, imposter Bravo) | PASS |
| 5 | Phone: reveal screen with no clue shows imposter and word only | PASS |
| 6 | Phone: words screen action button fully visible above the bottom bar | PASS |
| 7 | Phone: long name (Delta with a very long name for testing the button fit): imposter card button fully visible | PASS |
| 8 | Phone: clue game ("עם רמז"), setup and reveal | PASS |
| 9 | Phone: reveal screen with clue (imposter Charlie) | PASS |
| 10 | Phone: "משחק נוסף" keeps the previous clue choice | PASS |
| 20–22 | Phone: first speaker is not the imposter, two more no-clue games | PASS |

## Round 2 items re-tested on the phone

| Item | Check | Result |
|---|---|---|
| 26d | Review note on an imported document is readable | PASS |
| 26c | Link text wraps inside its card | PASS |
| 16 | 21 שאלות "איך משחקים" row | PASS |
| 7 | Expenses without receipt: list, attach receipt, count goes down | PASS |
| 7 | Open tasks: finish one, count goes down | PASS |
| 7 | Close-out: remaining receipts and task, Today shows "הכול סגור", expenses still listed | PASS |

Note: the steps for item 7 were logged as PASS by the tester using "Pass" for each step. The details of the final state are in the chat log.

## Findings (severity to be set by the owner)

1. **Participants list: long name overflows the row (Medium, suggested).**
   Settings → משתתפים. When a participant's name is long ("Delta with a very long name for testing the button fit"), the row does not wrap. The name runs past the right edge, the whole page shifts sideways, and the "השבתה" and trash buttons go off-screen. The same name wraps correctly in the game's participant picker. Screenshot 10:33 (device).
2. **"הטיול הבא" card does not show on Today after dates change to the future (U-1, Medium, suggested).**
   The trip "QA ציר זמן" was moved to 1–10 Apr 2027. The Timeline shows the trip ("הטיול מתחיל בעוד 102 ימים"). Today shows "אין תכניות להיום" in the visible part and no "הטיול הבא" card. Only the top of Today was checked; the card may be lower on the page. Screenshot 10:47 (device).
3. **Review note on imported documents shows English text inside the Hebrew app (observation).**
   Examples: "No attraction/event ticket information is present in the supplied source." and "Individual event pages or a booking confirmation are required…" Screenshot 10:44 (device). Owner to decide.
4. **Suggestion: add vowel marks (ניקוד) to the word and the clue.**
   Some words can be confused without them. Suggestion only.

## Not run

- Item 11 (no other open trip → no card): needs a separate account with no real trips open.
- Item 15 (no-end-date trip, "exactly as in 1.2"): needs a 1.2 build for comparison.
- Item 28 (scanned TIFF import, "too large" message): needs a TIFF file on the phone.
- Imposter long-word case (I-2): the trip's word list was not changed to a long word; the long-name check (step 7) passed.
- Small window / second phone (round 3 section D, item 3): not run.
