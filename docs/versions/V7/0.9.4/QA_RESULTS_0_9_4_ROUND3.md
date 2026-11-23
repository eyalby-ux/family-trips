# 0.9.4 — QA round 3 results

Date: 2026-11-23. Build tested: `0.9.4-5b5524bd` on `qa` (not promoted; Production runs `0.9.3.3-5cf52fda`). The brief: `docs/versions/V7/0.9.4/QA_ROUND3_BRIEF_V1.md`. Full log: `PO_DECISIONS_0_9_4.md` (same folder).

## Results

| Item | Check | Result |
|---|---|---|
| — | Build check: Settings → אודות shows `0.9.4-5b5524bd` | PASS |
| — | Ready game, turn-start screen; turn-start text matches P94-P8 | PASS |
| 5 (P94-P7) | Game page: the two round lines, each on its own line | PASS |
| 1 (P94-P4) | Swipe with real touch in the manual-team list | PASS |
| 2 (P94-P3) | Timer red in the last 10 seconds, red to 0:00, next turn-start in white | PASS |
| 3 (P94-P5) | Winner fanfare with the animation | PASS |
| 3 (P94-P5) | Tie: no fanfare | PASS |
| 3 (P94-P6) | Tie: animation "ניצחון משותף!" naming both teams; end headline "ניצחון משותף!" | PASS |
| 3 | Tie history row "שתי הקבוצות · 3:3" | PASS |
| 4 (P94-P1) | Vibration and beep at 0:00 on Samsung with the app installed | PASS |
| 4 | Vibration and beep in the browser without the app installed | LEFT OPEN (PO: no need to test) |
| 5 | Wording of the round lines and play-screen chips | PASS (PO: "its OK", no change) |
| 6 (P94-F5) | Writing counter order "משפט 1 מתוך 3" | PASS (order verified; later counts not shown) |
| 7 | Winner animation run twice | PASS |
| 7 | No sideways scroll on the setup rows and team list | PASS |
| 6 | Describer rotation | Automated test by the developer (not a live item) |

## Finding

- **Duration row on the game page reads "30–20 דקות".** The range is inverted. Severity not yet set by the PO; it needs a fix in the next build.

## Open

- The browser-without-app vibration and beep (item 4), left open by the PO.
- Counter counts after "משפט 1 מתוך 3" (only the order was shown).

## Change requests — status

- P94-P3 (red timer): PASS.
- P94-P4 (swipe to switch teams): PASS.
- P94-P5 (win fanfare, winner only): PASS.
- P94-P6 (tie headline "ניצחון משותף!"): PASS.
- P94-P7 (round lines): PASS.
- P94-P8 (turn-start text): PASS.
- P94-F5 (counter order): PASS.

## Update (PO, 2026-11-23 19:05)
- The duration-row finding ("30–20 דקות") is closed by the PO as not relevant. No fix.
