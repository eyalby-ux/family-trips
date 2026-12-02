# Kickoff — Beta 0.9.5.3: promote 0.9.5.2, then the QA round 3 corrections (C15–C18)

This is an authorized kickoff. It follows `docs/versions/V7/0.9.5/QA_RESULTS_0_9_5_2_ROUND3_V1.md`, where `0.9.5.2`
passed every check and the Product Owner made four small change requests active. On 2026-12-02 the Product Owner
decided:
- **Promote `0.9.5.2-552260d2` to Production now** (section 1).
- **`0.9.5.3` is a small build with C15–C18 only** (sections 2–5).
- **Receipts (C6), participant balances (decision 11) and marking a transfer as done (decision 12) move to
  `0.9.5.4`**, kicked off separately after a mockup review. Don't start them here.

**Attached (from the planning project):** `MVP_DELIVERY_PLAN_CURRENT_STATE.md` (`V197`).

## 0. Before starting

- Copy this kickoff into `docs/versions/V7/0.9.5/` and commit it, documentation only, before any code, together
  with `QA_RESULTS_0_9_5_2_ROUND3_V1.md` (already in that folder, not committed) and the attached `V197` plan at
  `docs/roadmap/MVP_DELIVERY_PLAN_CURRENT_STATE.md` (your copy is `V194`).
- Checked by planning against the repository at `2644d88` (read only), file and line numbers as of that commit:
  - C15: the per-list "+ הוספת פריט" button in `packingView()` (`src/v5-app.js` ~1480) is `.add-dashed`, which has
    `align-self:flex-start` in `src/styles.css` (~720), so in RTL it sits on the right.
  - C16: `TL_MODES` and `TL_SHIFT_LABEL` (`src/v5-app.js` ~604), `availableTimelineModes()` (`src/operational-data.js`
    ~232: `month` from 32 days), the `month` branch of the timeline render (~773), the swipe mode list (~3368), and
    the month-only stays legend in `timelineCalendar()` (~664).
  - C17: `calendarRows()` (`src/timeline-view.js` ~152) uses `tripWeekRows()` for a trip of at most
    `TRIP_GRID_MAX_ROWS` (4) weeks, else `monthWeeks()` for the cursor's month; a cell outside the trip with no
    entries renders blank.
  - C18: the "עלויות" card (`src/v5-app.js` ~2478) shows "סה״כ לפריט" only when `entries.length>1`.
- Production runs `0.9.4.1-3bfe2f83`; `qa` holds `0.9.5.2-552260d2`. `origin/version/V7` is still at `f1faa4c`
  (60 local commits); the Product Owner pushes, not you.

## 1. Promote 0.9.5.2 to Production

The Product Owner authorized it on 2026-12-02 after QA round 3 (all checks passed; the Editor role is still untested
for lack of a second account, a known gap, not a blocker).
- Promote the exact `qa` build `0.9.5.2-552260d2`, the same way `0.9.4.1` was promoted: keep a backup of the current
  Production index and a rollback record under `docs/versions/V7/0.9.5/`, deploy, and confirm the live build string
  reads `0.9.5.2-552260d2`.
- Don't rebuild for the promotion. If the `qa` build can't be promoted as is, stop and report.
- Do this **before** any `0.9.5.3` code, and write a short promotion record.

## 2. C15 — the packing list's add button on the left

- In the packing list, each list's "+ הוספת פריט" button moves to the **left** edge (in RTL, `align-self:flex-end`).
- Scope it to the packing page (`.packing-card .add-dashed`). `.add-dashed` is also used elsewhere; those keep their
  place. The "+ קטגוריה" button in the page head doesn't change.
- Nothing else changes: same label, size and action.

## 3. C16 — drop the month view

- The ציר הזמן mode control loses "חודש": a trip of 8 days or more shows **טיול · שבוע · יום**; a trip of 7 days
  or fewer keeps **טיול · יום**.
- Nothing is lost: for a trip longer than four weeks the טיול view already pages by calendar month (the arrows and
  swipe), with the stays strip and the next-item card that the month view lacked.
- Remove the `month` mode cleanly: `TL_MODES`, `TL_SHIFT_LABEL`, `availableTimelineModes()`, the render branch, the
  swipe list, and the month-only stays legend in `timelineCalendar()` (now dead code). Keep the month-paging logic
  that the טיול view uses (`monthWeeks()`, the paged path in `calendarRows()`, `shiftTimeline`/`swipeCursor` for
  `all`).
- Any saved or in-memory `timelineMode` of `month` falls back to `all` (line ~770 already does this for an
  unavailable mode; keep that true).

## 4. C17 — no empty weeks before or after the trip

- In the טיול calendar, **drop week rows before the trip's first day and after its last day in which every cell
  would render blank** (no day of the trip and no entries). Example, the 45-day QA trip (10 Jan–23 Feb 2027): the
  January page starts with the row of Sunday 10 Jan (the two rows for 1–9 Jan go); the February page ends with
  the row of Tuesday 23 Feb (the rows for 28 Feb onward go).
- A row with any day of the trip, or any dated entry (a booking or task before or after the trip, for instance),
  stays, including its blank cells outside the trip. Weekday columns don't shift: a trip starting on a Wednesday
  still shows that day under ד׳.
- **Both ends**, as the Product Owner decided on 2026-12-02 (first leading rows only, then trailing rows too).
- Applies to the pages that hold the trip's first and last days; other pages are unchanged. The month title and
  arrows don't change.

## 5. C18 — "סה״כ לפריט" whenever there is a linked expense

- In the item page's "עלויות" card, show "סה״כ לפריט" whenever the item has **at least one linked expense**, with
  or without an item price. An item with a price and no linked expense keeps showing the price row only (no total
  that repeats it). The total keeps its per-currency form ("THB 1,400 · $20") and C13's rounding.

## 6. Quality gate and deployment

Add `tests/beta-0-9-5-3.mjs`, registered in `package.json`, and update older tests that render or expect the
month view (including C14's month-view render, which moves to the טיול view):
- C15: the packing add button renders with the packing-scoped class; other `.add-dashed` buttons are untouched.
- C16: `availableTimelineModes()` never returns `month` (7, 8, 31, 32 and 45 days); a `timelineMode` of `month`
  falls back to `all`; the long trip still pages by month in the טיול view.
- C17: the 45-day trip's January page starts on 10 Jan and its February page ends with the row of 23 Feb; a trip
  starting or ending mid-week keeps its row with blank cells outside the trip; a dated entry before or after the
  trip keeps its row; a short (≤ 4 weeks) trip is unchanged.
- C18: one linked expense with no price shows the total; a price with no link shows no total; price plus one link
  shows it.

Run the full gate (`npm run check`, the full suite, the production build) and deploy to `qa` as
**`0.9.5.3-<build-hash>`**. **Don't promote it to Production.** Write the implementation report, a QA brief and a
short summary for planning in `docs/versions/V7/0.9.5/`.

## 7. Report back

- The promotion: the live build string, the backup and rollback record, any issue.
- Commits and the `0.9.5.3` build identifier.
- What was built for each of C15–C18, and any Hebrew string that changed.
- Anything in this prompt that didn't fit the code.
- For QA: where to see each change on the 45-day trip and the demo trip.
