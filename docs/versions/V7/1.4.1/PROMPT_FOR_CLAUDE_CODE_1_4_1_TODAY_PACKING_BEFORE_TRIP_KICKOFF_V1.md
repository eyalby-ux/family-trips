# Kickoff for the Development Agent — Release 1.4.1: Today before the trip shows the packing list

**Date:** 2026-12-25
**From:** the planning assistant, for the Product Owner (Eyal)
**Production:** `1.4-6552d8c4` (deploy `6b2aead16b3705745aa902cd`, code commit `6552d8c`).
**Version:** `1.4.1`
**Deadline:** promoted to Production by **30 December 2026** (Product Owner). If QA isn't clean by then, the trip stays on `1.4`.
**Mockup:** `MOCKUP_TODAY_PACKING_1_4_1_V1.html`, exported from the canvas "היום לפני הטיול: רשימת האריזה" (https://claude.ai/artifact/Tjgqjom42QQd8ASy41gjLK). Its frames ב, ג and ד are the spec; frame א was the option not chosen. Names and numbers are examples.

## 1. The change (Product Owner, 25 December)

**Until the trip starts, including the day of the first flight, the Today hero shows the packing list in place of the game suggestion** ("הצעת משחק ליום פנוי" and "כל המשחקים"). From the next day on, Today is exactly as in `1.4`.

- **"Before the trip"** means today is on or before the trip's first day, by the same rule `challengeDay` uses in `src/daily-challenge.js`: the first day is the first flight's day when that flight is on or before the trip start, otherwise the trip start.
  - Thailand 2027: through 7 January.
  - Use the rule itself; don't hard-code the dates.
- **The block (frame ב, "by participant"):**
  1. A heading, "רשימת האריזה", with "נארזו X מתוך Y" over **all** packing items of the trip, and a progress bar.
  2. One row for **"משותף"**: items with no participants. Then one row per active participant ("בטיול"), in the participants' order, counting only items assigned to that participant. Each row has a small bar and "נשארו N", or "הכול ארוז" when N is 0.
  3. A tap on a row opens Packing with that participant selected (`state.packingParticipantView`, as the carousel does). A tap on "משותף" opens it on `shared`.
  4. Under the rows: "לחיצה על שורה פותחת את האריזה של אותו משתתף".

  Note that `visiblePackingItems()` for a participant also includes shared items; the row's count must not. An item assigned to several participants counts once for each of them, and once in the total.
- **On the first flight day (frame ג):** the same block, under the leading flight card.
- **Everything packed (frame ד):** "הכול ארוז · Y מתוך Y" with a full bar and one button, "לרשימת האריזה".
- **No packing items at all:** one line, "עדיין אין פריטים באריזה", with "לרשימת האריזה". No game suggestion. This is a planning default; confirm it in the report.
- **Unchanged:**
  - "גישה מהירה" below (tasks, משימות / קניות / אריזה);
  - "הבא בתור", the leading item, the plan;
  - the Daily Challenge card (it stays on the home day and the airport day);
  - pending suggestions;
  - the after-trip screen (`1.3`);
  - every day from the day after the first day.

## 2. Ground rules

- **Branch from Production, not from `version/V7`'s head.** `version/V7` already holds `1.5` work (`850dc76`, `ae19e0e`, `85ac339`). Build `1.4.1` on a new branch from `6552d8c`, and merge it into `version/V7` (into `1.5`) afterwards. Say how you did it in the report.
- **Change only Today's hero** (`todayView()` in `src/v5-app.js`). No change to the packing data, Packing itself, the rules or the functions.
- `tests/release-1-3.mjs` locks `todayView()` by a hash. Add this change to its list of approved changes, as `1.4` did for finding 8, and keep the hash.
- No on/off switch, as in `1.4`. Rollback: restore the `1.4` deploy `6b2aead16b3705745aa902cd`.
- Deploy to `qa` only. The Product Owner promotes, and you push only when told.
- Test on QA trips only. **Never on תאילנד 2027 or אתונה - יולי 2027.**
- No family emails anywhere.
- Watch `1.4`'s two traps: never deploy with a linked `node_modules`, and use LF line endings for the tests.

## 3. Quality gate

- Version `1.4.1`; `tests/release-1-4-1.mjs`, added to `npm test`; widen the version pins.
- **Tests for:**
  - the day rule: a day before the trip, the home day, the first flight day, the trip start when the flight was the evening before, and the day after the first day (where the game suggestion is back);
  - the counts: shared versus per-participant, an item with two participants, inactive participants left out;
  - "הכול ארוז";
  - the empty list;
  - a tap opening Packing on the right participant;
  - "גישה מהירה" unchanged;
  - Today of a trip in progress unchanged.
- `npm run check` exits 0. After the deploy to `qa`: files identical, functions return 401 when unsigned.
- Screenshots at 390 px of frames ב, ג and ד from `qa`, on QA trips dated so that today is before the trip, the first flight day and the day after.

## 4. What to hand back

1. `IMPLEMENTATION_REPORT_1_4_1.md`: the branch and commits, the build id, what you couldn't check, and the rollback.
2. `QA_PHONE_CHECKLIST_1_4_1.md`: a short list, one step per line with the expected result. It covers the days above, the counts, a tap per row, "גישה מהירה", the Daily Challenge card on the home and flight days, and the day after.
3. A short summary for the planning assistant, including how `1.4.1` was merged into `1.5`.
