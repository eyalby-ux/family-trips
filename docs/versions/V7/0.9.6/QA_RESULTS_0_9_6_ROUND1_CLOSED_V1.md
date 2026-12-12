# QA results: Beta 0.9.6 (21 שאלות), Round 1 (closed 2026-12-12)

- Build: `0.9.6-551092e6` on `qa`. Trips: "QA ציר זמן · 45 ימים" and "תאילנד 2027" (PO agreed to test on Thailand). The PO asked QA not to use "תאילנד 2027" for the browser checks after 14:54 on 2026-12-06.
- Tester: PO (Eyal), phone (Android, screenshots), and the PO's regular Chrome. QA's built-in browser pane (signed in by the PO on 2026-12-12) was used for the 45-day trip checks only. The pane cannot show native confirm dialogs; the give-up button in the pane did not respond twice (AI game and participant game), which matches the native confirm "לוותר ולחשוף את הסוד?".
- Round status: closed by the PO on 2026-12-12. Item 9 retest at the new limit of 10 is carried to the next round.

## Results

| Item | Result | Notes |
|---|---|---|
| 1. Page, rename, 3×3 grid | PASS | Catalog row "21 שאלות", nine tiles, same size, names and icons. PO: the "חיות ים" icon looks fine. |
| 2. האפליקציה עונה, a game | PASS | Counter 21→15 after six counted questions; non-counted questions marked "לא נספרה". PO accepted the lion-cub answer. |
| 3. Guessing | PASS | Wrong guesses cost a question; right guesses win with "שיא חדש!". The English "Spiderman" was a PO typing mistake, withdrawn. |
| 4. Ending without a win | PASS | Give-up and 21-question ends in both modes. Link "לראות את כל השאלות והתשובות" present on the phone; missing on two desktop screens (14:25, 14:26). |
| 5. Records | PASS | PO verdict 2026-12-11; record 7 shows on the grid. |
| 6. Microphone | PASS (phone) | PO 2026-12-11: voice works, Hebrew recognised. |
| 7. Own category | PASS | Refusal "נשק", start "זמרים ישראלים", win in 8 questions. Low finding (see log). |
| 8. משתתף עונה, online | PASS | Answer taps, counter, undo, wrong guess (PO, phone). Right guess, "הסוד (למיכל)" return and participant give-up PASS (PO, 2026-12-12). |
| 8 (confirm). Give-up confirmation | PASS | "לוותר ולחשוף את הסוד?" with OK and Cancel, both work (PO, regular Chrome). |
| 9. Five-game limit, shared across devices | PASS at 5 | Message "נגמרו המשחקים להיום — נסו מחר" on the phone. **Change: limit replaced by 10 AI games per trip per day (PO, 2026-12-12). Retest at 10 next round.** |
| 10. Offline (phone) | PASS | Game list and instructions load offline; participant game works offline; AI mode shows its connection message. |
| 11. Resume, abandon, category switch | PASS | Resume with "להמשיך" (19 left); category switch warning (PO, 2026-12-12). |
| 12. Look and feel | PASS | 21 שאלות page, Today and timeline (PO, 2026-12-12). List-jump finding logged (Medium). |
| 13. Regression | PASS | Catalog filters, favourites, all seven games open, Today, timeline, hub, expenses (₪0.1 gap to check), Smart Import hotel H-001 (PO, 2026-12-12). |

## Findings (see `QA_SUGGESTIONS_LOG_V1.md`)
- High: the Dory game answers legs and walking for a fish (2026-12-11).
- Low: "זמרים ישראלים" question 7 answered "לא" (2026-12-06).
- Medium: the question list jumps to the top after submit (2026-12-11).
- Withdrawn: the "נגמרו המשחקים" message staying on screen.

## Requests
- Change: AI games limit 10 per trip per day (2026-12-12).
- QA test trip setup in advance (2026-12-12).
