# QA summary for the development agent: Beta 0.9.6 (21 שאלות), Round 1, closed 2026-12-12

- Build tested: `0.9.6-551092e6` on `qa`.
- Round status: **closed by the PO on 2026-12-12.** One item is carried to the next round (item 9, retest at the new limit).
- Full results: `QA_RESULTS_0_9_6_ROUND1_V1.md` (this folder). Findings and requests: `QA_SUGGESTIONS_LOG_V1.md` (project).

## What the development agent must act on

1. **Change request (PO, 2026-12-12): AI games limit.** Replace the current limit of 5 AI games per trip per UTC day with **10**. Participant games are not counted. The reset stays at 02:00 Israel time. Planning numbers it; QA retests at 10 once the build is on `qa`.
2. **High, AI answer quality (2026-12-11).** Dory game (secret דורי, a fish): questions 5 and 10 answered "כן" for legs and walking on the ground, and the answers contradict question 4. Fix in the AI answer prompt.
3. **Low, AI answer quality (2026-12-06).** "זמרים ישראלים", secret נועה קירל: question 7 "האם היא נשואה לאדם מפורסם?" answered "לא". Web reports describe her marriage to the goalkeeper דניאל פרץ. Fix in the AI answer prompt.
4. **Medium, question list (2026-12-11).** After a question is submitted in the AI game, the list jumps to the top instead of keeping the newest question in view. Mode: AI, phone, 0.9.6 build.
5. **Check, not a finding yet.** Expenses on the 45-day trip: total ₪9,802.5, but the category amounts add up to ₪9,802.4. Probably rounding; the development agent should confirm.
6. **Test data for QA (request, 2026-12-12).** Set up in advance, before any test that needs it, activities with a ticket, a link and a location on the "QA ציר זמן · 45 ימים" trip, marked as test data ("QA TEST — not a real booking"), dated inside the trip range or with the trip dates changed. QA may change the trip itself, but asks in advance.

## Results of the round

| Area | Result |
|---|---|
| 1. Page, rename, 3×3 grid | PASS |
| 2. האפליקציה עונה, a game | PASS |
| 3. Guessing (wrong, right, misspelling) | PASS |
| 4. Ending without a win (give-up, 21-question end) | PASS |
| 5. Records | PASS |
| 6. Microphone (phone) | PASS |
| 7. Own category (refusal, start, win) | PASS (Low finding, see 3) |
| 8. משתתף עונה (participant mode, online), incl. give-up | PASS |
| 8 (confirm). Give-up confirmation | PASS (OK and Cancel both work in regular Chrome) |
| 9. Five-game limit, shared across devices | PASS at 5; **change to 10 requested** (see 1) |
| 10. Offline (phone) | PASS |
| 11. Resume, abandon, category switch | PASS |
| 12. Look and feel (21 שאלות page, Today, timeline) | PASS; list-jump finding (see 4) |
| 13. Regression (catalog filters, favourites, all seven games, Today, timeline, hub, expenses, Smart Import hotel H-001) | PASS; expenses ₪0.1 check (see 5) |

## Notes for the development agent

- The built-in browser pane could not confirm native confirm dialogs (the give-up confirm, "לוותר ולחשוף את הסוד?"). The same confirm works in regular Chrome and on the phone, so this is a test-tool limitation, not an app defect.
- Two QA attempts to save a new activity in the pane did not submit (the form stayed open). The PO's phone and Chrome were not checked for this; see item 6 above.
- Some game pages show an empty state ("הוסיפו יעד לטיול כדי לבנות…") because the 45-day trip has no destination. This is expected.
- The 0.9.6 commits are not pushed by QA. The PO decides on push and promotion.
- QA did not run git in the checkout.
