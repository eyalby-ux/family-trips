# QA results - Release 1.3, round 4

Date: 20 Dec 2026.
Build: qa `1.3-0ffbe942` (Settings → אודות confirmed in the browser pane).
Trip: "טיול חדש" (10–16 Dec 2026), QA data only. Not touched: תאילנד 2027, אתונה - יולי 2027, and "הופעות ואירועים" (not a QA trip, not changed).
Production not touched. No app code changed.

## Results

| Item | Check | Result |
|---|---|---|
| Build | Settings → אודות shows 1.3-0ffbe942 | PASS (browser) |
| Finding 1 | Long participant name stays inside its row; the page doesn't shift; the picker shows the name | PASS (browser, at desktop width); PASS (phone, verified by the owner) |
| Finding 2 | "הטיול הבא" card on the ended trip | PASS (card shown on the ended trip, browser; verified by the owner) |
| Finding 2 | "הטיול הבא" card says "בעוד N ימים" after another trip's date moves to the future | PASS (owner, verified on the phone) |
| Finding 4 | ניקוד on the word and clue | NOT CONCLUDED. Phone: the owner rebuilt the list and played four games with no ניקוד seen. Browser: one game on the rebuilt list (20 of 20 words) showed "מזוודה" and clue "בגדים", with no ניקוד and no ambiguous word. Ten games were not completed: the pane's "משחק חדש" is blocked while a game is in progress. The words of the rebuilt list were not visible, so it is not known whether any word was ambiguous |

Participant "Delta" was renamed to a long name for the browser test and restored to "Delta" afterwards.

## Notes for development

- The implementation report (`IMPLEMENTATION_REPORT_1_3.md`, round 3 table, finding 4) says "Not built" on line 118. The owner section below it says "built". Please correct line 118.
- Finding 4: a rebuilt list (20 of 20) was in place for the owner's phone games and the browser game. The browser pane could not start new games while one was in progress, so the ten-game check was not completed. Development can confirm whether the new rule reaches the list builder, for example by checking the words of a rebuilt list.
- Finding 4, the rebuild itself: "רשימה חדשה" did nothing in the browser pane on earlier attempts. The owner rebuilt the list on the phone.

## Phone follow-up (20 Dec, owner)

- Deleted the leftover test document "https://www.example.com/": PASS
- Long word on the words screen, button fully visible (I-2): PASS
- Phone rotated to landscape, button reachable: PASS

## Not run (unchanged)

- Item 11: untested, dropped by the owner
- Item 15: untested, dropped by the owner
- Item 28 (scanned TIFF import): not relevant, removed by the owner
- Imposter long-word case (I-2)
- Second phone or small window
- Failed document "https://www.example.com/" in an old QA trip (manual delete)
