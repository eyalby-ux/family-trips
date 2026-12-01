# Kickoff — Beta 0.9.5.2: Expense Tracking corrections (C13, C14, C5, C7)

This is an authorized kickoff. It answers the questions in your
`docs/versions/V7/0.9.5/PLANNING_AGENT_SUMMARY_0_9_5_1.md` (§3, §6). The Product Owner decided every open point
on 2026-12-01, one question at a time; the record is `EXPENSE_TRACKING_0_9_5_2_DECISIONS_V1.md`. **C6
(receipts) is not in this version:** it moves to its own `0.9.5.3`, kicked off separately after this one.

**Attached (from the planning project):**
- `EXPENSE_TRACKING_0_9_5_2_DECISIONS_V1.md`: the ten decisions, with the defaults planning set.
- `MOCKUP_EXPENSE_0_9_5_2_V1.html`/`.md`: the mockups you asked for. Frame A is C5's main view, Frame B the
  person page, Frame C C14's half-tinted cells, Frame D C7's item-page card. Build against them; if something in
  the code makes a detail unworkable, say so in your report instead of changing it quietly.
- `MVP_DELIVERY_PLAN_CURRENT_STATE.md` (`V194`).

## 0. Before starting

- Copy this kickoff and its attachments into `docs/versions/V7/0.9.5/` and commit them, documentation only,
  before any code. Commit the attached `V194` plan to `docs/roadmap/MVP_DELIVERY_PLAN_CURRENT_STATE.md` in the
  same commit (your copy is `V193`).
- Checked by planning against the repository at `33769cd` (read only): `formatAmount()` in `src/expenses.js`
  rounds to two decimals; `groupEntries(…,'participant',…)` groups by `forIds` with a "כולם (משותף)" group and
  a "משותף ל־N" note; `costEntries()` gives item prices `payerIds:[]`; `coversEveryone()` compares against the
  participants active now; the calendar cell in `timelineCalendar()` tints by `nightStay()` with `stay-start` /
  `stay-end` classes; `detailView()` has no cost section; `storage.rules` allows only
  `trips/{tripId}/sources/{sourceId}/{fileName}` (relevant to `0.9.5.3`, not this version).
- Production runs `0.9.4.1-3bfe2f83`. `qa` holds `0.9.5.1-8f962894`; replacing it with `0.9.5.2` is expected.
  `origin/version/V7` is still at `f1faa4c` (55 local commits); the Product Owner pushes, not you.

## 1. C13 — one decimal for expense amounts

- `formatAmount()`: at most **one** decimal, and **no trailing ".0"**: `₪2,880`, `THB 1,200`, `₪315.1`,
  `₪6,806.1`. It feeds the hero, the per-currency line, every group and entry row, "≈ ₪…", the Trip Center
  tile, and the new C5 and C7 figures below.
- **Round for display only.** Totals and group sums are computed from the exact amounts and rounded when
  shown, so rows on screen can differ from their total by 0.1. Don't round entries before summing.
- Not affected: the rates in currency settings keep full precision; the amount typed in the form is stored as
  typed; an item's "מחיר" row keeps showing the stored text as it does today.

## 2. C14 — half-day tint on check-out and check-in days

Mockup Frame C.
- **Where:** the calendar cells of the טיול and חודש views only (they share the cell in `timelineCalendar()`).
  The week view keeps its stay stripe; the day view keeps the hotel's name and dot.
- **Rule:** a night in a hotel tints the day fully, as today. The **check-in day** (a hotel's start date) tints
  the **afternoon half**; the **check-out day** (its end date) tints the **morning half**. A day with both shows
  both halves, each in its own hotel's colour, with no overlap. The last day of a trip, a check-out with no new
  hotel, now shows the morning half (today it has no tint).
- **Which half:** morning is the **right** half and afternoon the **left** (reading direction). The halves are
  fixed: don't derive them from real check-in or check-out times.
- **Only hotels**, as today. Rental cars and other non-hotel stays keep their own lane in the strip and are not
  tinted.
- A hotel with check-in and check-out on the same date (no night) tints the afternoon half; if another hotel
  checks out that day, that hotel takes the morning half.
- Rethink the `stay-start` / `stay-end` corner rounding so it still reads well with half cells.
- **Accessibility:** the cell's `aria-label` names a change-over day ("יציאה ממלון X, כניסה למלון Y" or just one
  of them), so colour is never the only signal.

## 3. C5 — the משתתף view by who paid, and a person's page

Mockup Frames A and B. Phase 1 still has no settling up: these are display figures, nobody owes anybody.
- **Shares:** an entry with several payers counts an **equal share** under each payer
  (₪300 paid by two: ₪150 each). The same for whom it covers: ₪300 for four is ₪75 each. An entry "for
  everyone" (`forIds` null) is shared by the participants who are active now, as `coversEveryone()` already
  assumes.
- **Main view (Frame A):** one row per participant, in the participants page's order. The big amount and the
  proportional bar are what the person **paid**; the sub-line reads "שולם ₪X · עבור ₪Y" ("שולם", a neutral
  form, because the app doesn't know a participant's gender). Remove the "כולם (משותף)" group: its expenses
  are inside each person's "עבור".
- **"ללא משלם":** item prices have no payer. They appear in a grey "ללא משלם · מחירי פריטים" row after the
  people, so the payers plus that row add up to the hero total. Item prices still count in each covered
  person's "עבור" (the item's `participantIds`, else everyone, as today).
- **Inactive participants** who paid or are covered are listed, with "לא פעיל" after the name; inactive ones
  with neither are not.
- **Amounts without a rate** are left out of a person's figures, with the same "ללא שער" note the hero uses.
- **Person page (Frame B):** a new view reached by tapping a person's row; back returns to "עלות הטיול" in
  משתתף mode. Two figures (שולם, עבור), then two lists, each row showing the person's share and the full amount
  ("₪150 · מתוך ₪300"), the domain, the date, "יחד עם …" for co-payers and "משותף ל־N" for shared entries. Rows
  open the expense, or the item for an item's own price, exactly as dashboard rows do. Tapping "ללא משלם"
  opens the same page listing only item prices.
- תחום and יום modes are unchanged apart from C13.

## 4. C7 — the item page shows its costs

Mockup Frame D.
- A "עלויות" card in `detailView()` on **every item type**: "מחיר הפריט" (only where the type has a price:
  Activity and Transport today), then "הוצאות מקושרות", one row per expense whose `linkedItemId` is this item
  (label, date, payer, amount; tapping opens the expense form), then "סה״כ לפריט" (per currency when they
  differ: "THB 1,400 · $20").
- A "+ הוסיפו הוצאה לפריט" button opens a new expense already linked to this item (domain locked, description
  pre-filled, as linking does today). With no price and no linked expense, the card shows only the button.
- No automatic duplicate check: the two separate labels are the answer to an item's own price also logged as a
  linked expense.

## 5. The "everyone" help line

The Product Owner keeps today's behaviour: "כולם" saves the participants active at that moment. Add a short
help line under "עבור מי" in the expense form, draft wording "כולם = מי שבטיול עכשיו". Nothing else changes.

## 6. Quality gate and deployment

Extend `tests/beta-0-9-5.mjs` (or add `tests/beta-0-9-5-2.mjs`, registered in `package.json`) with:
- C13: whole numbers, one decimal, the 0.1 display drift case (three rows of ₪40.149), and that rates and the
  stored amount keep their precision.
- C14: check-in, check-out, both on one day, the trip's last day, a same-day stay, no tint for a rental car;
  renders of the trip and month views.
- C5: equal shares for payers and covered people; everyone-shares among active participants; the "ללא משלם"
  row; payers plus "ללא משלם" equal the hero total; inactive participants; no-rate amounts; a render of the
  main view and the person page.
- C7: the card on an Activity, a Transport item and a Hotel; the add button pre-links the item; a render.

Run the full gate (`npm run check`, the full suite, the production build) and deploy to `qa` as
**`0.9.5.2-<build-hash>`**. **Do not promote to Production.** Write the implementation report and a QA brief in
`docs/versions/V7/0.9.5/`, and a short summary for planning.

## 7. Report back

- Commits and the build identifier.
- What was built for each of sections 1–5, and every new Hebrew string (the Product Owner reviews copy in QA).
- How you handled the corner rounding in C14.
- Anything in the mockups or this prompt that didn't fit the code.
- The QA data the next round needs on the demo trip and the 45-day trip: an expense with two payers, one for a
  subset, an item price, an inactive participant who paid, a check-out and check-in on one day.
