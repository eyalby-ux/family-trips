# 1.4.1 on Production: QA results

**Date:** 25 December 2026. **Build:** `1.4.1-be59b5a3`, Production deploy `6b2e2758a36593a1417b474a` (id reported by development).
**Result:** pass. No new findings. QA for 1.4.1 is closed.

## Browser (QA agent, QA trips only)
- Build id correct; five main files identical to qa; three functions 401 unsigned.
- Signed in; the trip list loads.
- Countdown: right number of days and first item; a tap opens the item.
- Packing: unpacking an item changed the count and was kept after a reload; a tap on "משותף" opens Packing on it.

## Phone (Product Owner), 4 of 4 pass
1. About shows `1.4.1-be59b5a3`.
2. The Thailand trip's countdown leads to 7 January.
3. Its first item and time are right, so the imported "12:00" case does not affect it as the trip is now.
4. Airplane mode, close and reopen: the trip opens with the countdown and packing list.

## Still open, low
- Findings 3, 4 and 5 from round 1.
- Imported items with no time are stored as 12:00 (from reading the code, not tested).

## Before the trip
Each family phone should open the app once online to get 1.4.1. Only the Product Owner's phone is confirmed.
