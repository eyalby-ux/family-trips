# Expense Tracking 0.9.5.2 — HMI (v1)

**Status: draft, for the Product Owner's review.** The mockups the Development Agent asked for in
`PLANNING_AGENT_SUMMARY_0_9_5_1.md` §4: C5's main row and person page, and C14's half-tinted cell. C7 is added
for reference. Built from `EXPENSE_TRACKING_0_9_5_2_DECISIONS_V1.md` (2026-12-01).

**Files:**
- `MOCKUP_EXPENSE_0_9_5_2_V1.html` — 4 phone frames (390 px, right-to-left).
- `MOCKUP_EXPENSE_0_9_5_2_V1.md` — this document.

**Sample data, the same in every frame:** four participants (אייל, דנה, נועה, יוסי). A dinner ₪300 paid by אייל
and דנה, for all four. The night train's own price THB 1,400 (≈ ₪208.2 at 0.1487), no payer, for all four. A
taxi ₪40.1 paid by נועה for herself. A souvenir ₪120 paid by יוסי for himself. Trip total ₪668.3. Every amount
follows C13: one decimal, no trailing ".0".

## What each frame shows

**Frame A — עלות הטיול, משתתף mode, by who paid (C5).** One row per participant, in the participants page's
order. The big amount and the proportional bar are what the person paid; the sub-line reads
"שולם ₪150 · עבור ₪127" ("שולם", not "שילם/שילמה": the app does not know a participant's gender). A shared expense counts an equal share under each payer and each person it is for (the
dinner: ₪150 for each of its two payers, ₪75 for each of the four). "עבור" includes each person's share of
expenses for everyone, so the old "כולם (משותף)" group is removed. A grey "ללא משלם · מחירי פריטים" row at the
bottom holds item prices, which have no payer; the payers plus that row add up to the hero total
(150 + 150 + 40.1 + 120 + 208.2 = 668.3). The other two modes (תחום, יום) are unchanged apart from C13.

**Frame B — a person's page (C5).** Reached by tapping a row in Frame A; back returns to עלות הטיול in משתתף
mode. Two figures (שולם, עבור), then two lists. "שולם": every expense the person paid, showing their share
and the full amount ("₪150 · מתוך ₪300", "יחד עם דנה"). "עבור": every entry the person is covered by, with
their share and the full amount, including item prices ("≈ ₪52 · מתוך THB 1,400 · מחיר הפריט"). Each row
opens the expense, or the item for an item's own price, as the dashboard does. The "ללא משלם" row opens the
same page shape with only the item prices. A participant who is inactive but paid something is listed, with
"לא פעיל" after the name.

**Frame C — trip calendar, half-day tint (C14).** Trip 8–17 Feb 2027: a Bangkok hotel from 8 Feb (check-out
13 Feb) and a Chiang Mai hotel from 13 Feb (check-out 17 Feb, the trip's last day). 8 Feb: afternoon half
only. 13 Feb: Bangkok's colour on the morning half (right), Chiang Mai's on the afternoon half (left), no
overlap. 17 Feb: morning half only (today this day has no tint). Nights in a hotel stay fully tinted. Same
cells in the חודש view. The week view keeps its stay stripe and the day view the hotel's name and dot.

**Frame D — an item page's costs (C7).** A "עלויות" card on every item type: "מחיר הפריט" where the type has a
price (Activity, Transport today), then "הוצאות מקושרות", one row per linked expense (date and payer on the
row; tapping opens the expense), "סה״כ לפריט", and "+ הוסיפו הוצאה לפריט", which opens a new expense already
linked to this item. The second card shows the same on a hotel, which has no price field until Phase 2.

## Points the spec settles that the frames don't show
- **Rounding (C13):** totals are computed from exact values and rounded only for display, so a visible sum of
  rows can differ from its total by 0.1.
- **Amounts without a rate:** a person's figures leave them out, with the same "ללא שער" note the hero uses.
- **The C14 cell's accessible label** names the change-over ("יציאה ממלון בנגקוק, כניסה למלון צ'יאנג מאי"), so
  colour is never the only signal.
- **The item page card with mixed currencies** shows each currency's total ("THB 1,400 · $20").

## Open from this round
- All new Hebrew copy is draft: "שולם", "עבור", "ללא משלם", "מחירי פריטים", "מתוך", "יחד עם",
  "עלויות", "סה״כ לפריט", "הוסיפו הוצאה לפריט", and the help line for "עבור מי"
  ("כולם = מי שבטיול עכשיו").
- The icons in the calendar chips are this mockup's emoji placeholders; the app keeps its own category icons.

## Tokens used
The app's own: `--ink #123F42`, `--bg #FCFAF7`, `--surface #FFFFFF`, `--border #E7E1DA`, `--accent-soft #F9ECE7`
(the paid bar), a warm grey `#F3F0EB` for the "ללא משלם" row. Stay colours from the app's `STAY_HUES`
(`#2F6B8F`, `#9C4F6E`) at their tint for the half-days.
