# 0.9.4.1 — QA round 2 results and requests for the Development Agent

Date: 2026-11-26. Build tested: `0.9.4.1-e0329cea` on `qa` (not promoted; Production runs `0.9.4-5b5524bd`). Brief: `docs/versions/V7/0.9.4.1/QA_ROUND2_BRIEF_V1.md`. Round 1 results: `QA_RESULTS_0_9_4_1_TIMELINE_ROUND_V1.md`. Full log: `PO_DECISIONS_0_9_4_1.md`.

## Result

All eight round-2 checks pass. Findings F1, F2, F3 and F4 from round 1 are closed.

## Round 2 checks

| # | Check | Result |
|---|---|---|
| 1 | Swipe feel (day view, 14-day trip) | PASS (PO: "swiping is good, no issues"). Device and browser not given. |
| 1b | Swipe direction | PASS, confirmed by the PO: dragging right goes forward, dragging left goes back, as built. This reverses the round-1 request. |
| 2 | Taps while swiping | PASS (PO: "works good"). |
| 3 | P94.1-P1, hotel segments and rental lane open their item | PASS. The Pai segment was not named separately. |
| 4 | Month arrows, 40-day trip (טיול and חודש) | PASS. Back arrow disabled in November, forward arrow disabled in December. |
| 5 | P94.1-F1, arrow visibility | PASS ("now its a clear difference"). F1 closed. |
| 6 | P94.1-F3 and F4, header and strip | PASS. F3 and F4 closed. |
| 7 | Strip labels, 40-day trip | PASS. Nothing cut mid-letter; the tonight dot hides no text. |
| 8 | Regression (round-1 items) | PASS. |

## Change requests to build

1. **P94.1-P4 — summary count chips open the trip center.** Tapping "N טיסות" in the trip view opens the flights in מרכז הטיול. Tapping "N מלונות" opens the hotels in מרכז הטיול. The "N חופשיים" chip is not included. Tapping a hotel segment on the timeline keeps its current behaviour (opens the hotel page). Not built on `e0329cea`.
2. **W1 — copy change.** The lodging section heading "לינות" becomes "לינה" (singular). Only this heading changes. Not built on `e0329cea`.

## Findings

None open. F1, F2, F3 and F4 are closed (F2 is closed by check 4).

## Notes

- The Pai segment (30 Nov – 2 Dec) was not confirmed separately in check 3; the PO's "works" covers the hotel segments in general.
- Device and browser for check 1 were not given.

## Round status

Round 2 is complete on the PO's checks. The next QA step is a build with P94.1-P4 and W1.
