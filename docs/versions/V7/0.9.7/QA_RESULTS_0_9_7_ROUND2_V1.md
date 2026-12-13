# QA results — Beta 0.9.7, round 2

Build: 0.9.7-db19b598 (verified in Settings → אודות). Production: 0.9.6.
Trip used: QA Test Trip (participants אייל, פאולה, דניאל, עמית, עפרי). תאילנד 2027 was not touched.
Date: 2026-12-13.

## Results

| # | Test | Result | Who checked / note |
|---|---|---|---|
| R2-1 | Build label shows 0.9.7-db19b598 | PASS | QA, built-in pane |
| R2-2 | Saved-stories section always on the story page, with empty-state line | PASS | QA, built-in pane |
| R2-3 | Ended story is listed after reload | PASS | QA: "סיפור בלי שם", 13.12, 5 participants, 9 words |
| R2-4 | Open a saved story: text only, share / copy / delete buttons | PASS | QA, built-in pane |
| R2-5 | Story ended with no words is dropped, not saved | PASS (expected) | PO |
| R2-6 | Delete a saved story (asks first) | PASS | PO (PO-reported; QA did not run it) |
| R2-7 | Tick-step screen jump fixed | PASS | PO |
| R2-8 | Regression checks | PASS | PO |
| R2-9 | Look and feel | PASS | PO |
| — | Missing title: edit icon beside the saved story's title | FAIL | Finding 1, Medium |

## Findings

1. **No edit icon for the story title, severity Medium.** A saved story has no way to add or change its title. Expected: a small edit icon beside the title. Checked in the pane: no icon beside "סיפור בלי שם" on the saved story page. PO disposition: fix in the next round. Request for the development agent.

## Not tested in round 2

- B1 (48 things per place) and B8 (10-board cap): skipped in round 1 at the PO's request.
- A4 "no word returns in the same game", A2 online start: not run in round 2.
- C games-list label: still for the PO to decide (see round 1).

## Notes

- The saved story "סיפור בלי שם" is still on QA Test Trip (9 words). QA did not delete it; the PO passed the delete test.
- A story ended with no words is dropped, as the PO expects.
