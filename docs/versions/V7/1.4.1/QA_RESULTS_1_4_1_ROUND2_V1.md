# 1.4.1: QA results, round 2 (final)

**Date:** 25 December 2026. **Build:** `1.4.1-be59b5a3` on qa (code commit `be59b5a`).
**Result:** pass, in the browser and on the Product Owner's phone. No must-fix finding is open. Ready to promote from the QA side; promotion is the Product Owner's decision (deadline 30 December).

## Fixes retested on qa
| Finding | Check | Result |
|---|---|---|
| 1 | Hotel at the default 12:00 and a flight at 13:00 on the first day | The flight is first |
| 1 | The same with a train at 09:00 | The train is first |
| 1 | Hotel only, no flight | The hotel is first |
| 2 | Person deactivated with an unpacked item of their own | "הכול ארוז · 5 מתוך 5" |
| 2 | Person activated again | "נארזו 5 מתוך 6", their row is back |

## Rechecked, pass
Two days and one day before, 23:59 and 00:01 around the first day, first day before and after the flight, the day after, an ended trip, an evening-before flight, Daily Challenge card on the home and flight days, row tap, item tap, no sideways scroll at 390 px. Clock shifted in the browser.

## Phone (Product Owner), 6 of 6 pass
1. About shows `1.4.1-be59b5a3`.
2. The countdown card with the evening flight.
3. "נארזו 5 מתוך 6", nothing cut off or overlapping.
4. A tap on a row opens Packing on that person.
5. Packing the last item gives "הכול ארוז · 6 מתוך 6".
6. Airplane mode, close and reopen: countdown and packing list appear.

## Open, can wait
- Findings 3, 4 and 5 from round 1 (low), unchanged.
- An imported item with no time is stored as 12:00, and the countdown would show 12:00 as a real time (from reading the code, not tested). A hotel no longer comes before a first-day flight, but another type of item with no time still could.

## Promotion
- Promote the tested qa deploy of `1.4.1-be59b5a3`; do not rebuild, and do not build from `version/V7` (it contains 1.5).
- Check that qa still shows this build right before promoting.
- Rollback: the 1.4 deploy `6b2aead16b3705745aa902cd`.
- `version/V7` (1.5) needs the two fixes from `be59b5a` too; QA did not check whether they are there.

## Test data
"QA 1.4.1 א" and "QA 1.4.1 ב" stay until after the Production check.
