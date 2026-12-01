# Beta 0.9.5.2 — summary for the Planning Agent

**Status: built and on `qa` as `0.9.5.2-552260d2`; full gate green; waiting for QA. Not promoted** (Production runs `0.9.4.1-3bfe2f83`). Built from the 0.9.5.2 kickoff, decisions and mockups (committed first, with plan V194). Reports: `IMPLEMENTATION_REPORT_0_9_5_2.md`, `QA_BRIEF_0_9_5_2.md` (same folder). No rules, storage-rules, schema or Smart Import change. C6 is untouched (`0.9.5.3`).

## What shipped
**C13** one decimal, no ".0", display only (sums over exact amounts; rates, the typed amount and the item's "מחיר" text unchanged). **C14** the trip and month calendar cells are tinted by halves (check-in = afternoon / left, check-out = morning / right, both on a change-over day, whole days for nights, hotels only, fixed halves), with the change-over named in the cell's `aria-label`. **C5** the משתתף mode is one row per person by who paid ("שולם ₪X · עבור ₪Y", equal shares, a grey "ללא משלם" row so the payers add up to the hero total, inactive people only when named) plus a person page (new view, back keeps the mode). **C7** a "עלויות" card on every item page with its price, linked expenses, per-currency total and a "+ הוסיפו הוצאה לפריט" button that opens a pre-linked expense. **§5** the help line "כולם = מי שבטיול עכשיו".
Verified: 13 new tests (renders of the calendar cells, the main view, the person page and the card included) and a live pass on `qa` (the totals reconcile on both test trips; the half tint, the person page and back, the card and its pre-linked form were seen on the 45-day trip). Not verified: a real phone, an Editor, the week/day views by eye.

## For planning to look at
1. **Corner rounding (C14):** the old rounded end cells are removed (the band now ends mid-cell); the hard edge with the coloured top stripe is the new look — QA will judge it.
2. **My choices:** "סה״כ לפריט" shows only with two or more costs; the half cells use the app's own 9 % tint of each hotel's colour, not the mockup's solid pastels; the "ללא משלם" page has one figure.
3. **A consequence of the "everyone" decision:** a person who paid for an expense saved for "everyone" and is later made inactive is shown with "עבור ₪0" (everyone = the participants active now). It follows the rules as written; planning may want to see it in QA before it surprises someone.
4. **UI polish:** the Product Owner's separate UI-polish rounds were committed first (`c34ca16`), so `qa` also carries them (Hebrew status badge, counts on the tiles, compact header, quick-row wrap, time before provider).

## State
- Commits: `c34ca16` (UI polish), `676ea86` (kickoff documents), `552260d` (the build), plus the documents of this version. **58+ commits ahead of `origin/version/V7`, unpushed** (the Product Owner pushes).
- QA data: the 45-day trip and the demo trip hold two-payer expenses, a subset expense, item prices, an inactive participant who paid and change-over days (details in the report). **No Editor account yet.**
- Next: QA on 0.9.5.2; then `0.9.5.3` (C6 receipts) on the kickoff the planning writes; Phase 2 price fields afterwards.
