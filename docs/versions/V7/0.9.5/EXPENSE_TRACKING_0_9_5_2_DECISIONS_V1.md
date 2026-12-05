# Expense Tracking — decisions for 0.9.5.2 and 0.9.5.3

Date: 2026-12-01. Decided by the Product Owner, one question at a time, on the design canvas
"0.9.5.2 — החלטות לתכנון" (each question shown with a worked example). Input: the Development Agent's
`docs/versions/V7/0.9.5/PLANNING_AGENT_SUMMARY_0_9_5_1.md` (§3, §6) and `QA_RESULTS_0_9_5_1_ROUND1_V1.md`.
Planning checked two of the developer's code findings before asking: `formatAmount()` rounds to two
decimals today, and `storage.rules` allows only `trips/{tripId}/sources/{sourceId}/{fileName}`. Every answer
below is the option the developer and planning recommended.

Already decided in QA (2026-12-01), not asked again: one decimal for expense amounts (C13); half-day tint on
check-out and check-in days (C14); attractions' price moves to Phase 2.

## C13 — one decimal
1. **Whole numbers drop the `.0`:** `₪2,880`, `THB 1,200`; a decimal shows only when there is one
   (`₪315.1`).
2. **Round for display only.** Totals are the true figure; rows on screen may differ from the total by 0.1
   (three rows of `₪40.1` under a total of `₪120.4`).
   Planning defaults, not asked: exchange rates in the currency settings keep full precision; the amount typed
   in the form is stored as typed; the item's "מחיר" row keeps the stored text as it is today.

## C14 — half-day tint
3. **The calendars only:** the trip and month views. The week view keeps its stay stripe, the day view the
   hotel's name and dot. Planning defaults, not asked: morning = the right half, afternoon = the left half
   (reading direction); fixed halves, not computed from real check-in or check-out times; a day with a
   check-out and a check-in shows both halves without overlap; rental cars and other non-hotel stays are not
   tinted.

## C5 — the משתתף view by who paid
4. **An expense with several payers counts an equal share under each** (₪300 paid by two shows ₪150 each).
   "For" works the same way (₪300 for four is ₪75 each). The person's own page still lists the expense at its
   full amount, with who else paid. In `0.9.5.2` this is a display split only; who owes whom follows in
   `0.9.5.3` (decision 11).
5. **Item prices with no payer** (an Activity's or Transport's own price) go in a grey **"ללא משלם"** row
   ("מחירי פריטים") under the people, so the paid column adds up to the trip total. They still count in each
   covered person's "for".

## C7 — the item page shows its linked expenses
6. **Every item type.** The section shows "מחיר הפריט" (only on types that have a price), then
   "הוצאות מקושרות" with one row per linked expense (tapping it opens the expense), a total for the item, and a
   "+ הוסיפו הוצאה לפריט" button that opens a new expense already linked to the item. The two separate labels
   are the answer to the double-count risk (the same payment typed on the item and as a linked expense); no
   automatic check.

## The "everyone" quirk
7. **Leave it.** "עבור מי: כולם" keeps saving the people on the trip at that moment; someone added later is
   not included in earlier expenses. A help line under "עבור מי" explains it ("כולם = מי שבטיול עכשיו",
   wording to be confirmed in QA).

## C6 — receipts (moves to its own version)
8. **Stored next to the trip's documents** (`trips/{tripId}/sources/{expenseId}/…`): no `storage.rules`
   change and no Firebase deployment. Erasing a trip's data must also delete receipts, the same way the game
   photos are swept today.
9. **One receipt per expense;** adding another replaces it.
10. **Its own version, 0.9.5.3,** right after 0.9.5.2, with its own QA (camera, offline upload, erase).

## Balances — who owes whom (added later the same day)
11. **Each participant's page shows a balance, in `0.9.5.3`** (Product Owner, 2026-12-01, after reviewing the
    design canvas "יתרה בדף המשתתף"). This reverses Phase 1's "no settling up" non-goal for the balance itself.
    - **Balance = what the person paid − their equal share of every expense someone paid** (the same shares as
      decision 4). In the canvas sample: אייל +₪75, דנה +₪75, נועה −₪75, יוסי −₪75; balances always add up to
      zero.
    - **Display:** a balance card at the top of the person page: "+₪75 · מגיע לאייל ₪75 מאחרים" (green) or
      "−₪75 · על נועה להעביר ₪75 לאחרים" (terracotta), the working ("שולם ₪150 − חלקו בהוצאות ₪75"), and the
      transfers that settle it ("יש לקבל: מנועה ₪75" / "יש להעביר: לאייל ₪75"), using the fewest transfers
      across the trip.
    - **Planning defaults, not asked:** item prices with no payer (an Activity's or Transport's own price) are
      left out of balances and named under the card ("לא כולל מחירי פריטים ללא משלם"); amounts in a currency
      with no rate are left out the same way; everything in ₪ at the settings' rates.
12. **A transfer can be marked as done** (Product Owner, 2026-12-01), e.g. "נועה העבירה לאייל ₪75". This needs
    a new synced record type, a transfer (from, to, amount, currency, date). Marked transfers count in both
    people's balances, so a settled trip shows everyone at ₪0. Planning defaults for the `0.9.5.3` kickoff, to
    confirm with its mockup: a "סמנו כהועבר" action on each suggested transfer on the person page (full amount
    by default, editable for a partial payment); a "העברות" list on the person page; a marked transfer can be
    edited or deleted; transfers are not expenses, so they never change the trip total.

## Marking transfers — the details (0.9.5.4)
Decided by the Product Owner on 2026-12-02, one question at a time, after the design canvas
"סימון העברה כבוצעה". Every answer is the recommended option.
13. **Both people's pages.** "סמנו כהועבר" next to each suggested transfer on the payer's page ("לאייל ₪75") and
    "סמנו כהתקבל" on the receiver's page ("מנועה ₪75"). Either records the same transfer, and both balances update.
14. **Anyone with access** (the Owner and any Editor) can mark, edit or delete any transfer, as with expenses.
15. **A prefilled sheet, any currency.** The amount starts at the suggested sum and can be changed (a partial
    payment leaves the rest as a new suggestion); the date starts at today; the currency is ₪ by default and can be
    any of the trip's currencies, counted in ₪ at the settings' rate (THB 500 at 0.11 = ₪55).
16. **Tap a transfer to edit it.** A "העברות" list on each person page; a row opens the same sheet with "מחיקה"
    inside, as expenses work today.
17. **A balance tag on the main משתתף view:** each row ends with a small tag, green "+₪75", terracotta "−₪75" or
    grey "₪0" when settled.

Planning defaults, not asked:
- **Balance = paid − share of expenses + transfers sent − transfers received.** Transfers never change the trip total
  or any "שולם"/"עבור" figure.
- Balances recompute whenever expenses or transfers change; marked transfers stay as recorded. Overpaying flips the
  direction (נועה pays ₪100 of ₪75: נועה +₪25, a new suggestion "אייל → נועה ₪25").
- A transfer in a currency with no rate is left out of balances and named, like expenses.
- Transfers are a synced collection of their own; a participant with transfers can't be deleted, as with expenses;
  erasing a trip's data deletes its transfers.
- Neutral Hebrew throughout ("חלק בהוצאות", "שולם", "הועבר"): the app doesn't know a participant's gender.

## C19 — Smart Import's Transport price goes into the price field (0.9.5.4)
18. **Align Smart Import with the manual price** (Product Owner, 2026-12-02, asked after QA round 3's open item on
    price placement). Checked read-only at `2644d88`: for train, ferry and rental-car bookings the model extracts
    `amount` and `currency` (`smart-import-schema.mjs`), but `transport-import-adapter.js` has no target for them, so
    they land as text lines in the item's notes. The manual price (C8, `0.9.5.1`) saves `details.amount` and
    `details.currency`, which is what the מחיר row, the "עלויות" card and עלות הטיול read. Activities already map
    both paths to the same field (`activity-import-adapter.js`). **In `0.9.5.4`:** map Transport's `amount` and
    `currency` to `details.amount` / `details.currency` as Activities do, and stop repeating them in notes. Items
    imported earlier are not migrated: their price stays in notes, to type into מחיר by hand. Flight, Hotel,
    Insurance, Restaurant and Attraction have no price field yet (Phase 2).

## C20 — the balance bar replaces the tag (0.9.5.4)
19. **A balance bar on the משתתף view** (Product Owner, 2026-12-02, from `QA_SUGGESTIONS_LOG_V1.md`, after approving
    a design artboard). It replaces decision 17's tag: each row's bar starts from a centre line (₪0), green to the
    right when the person is owed, terracotta to the left when they owe, the line alone when settled. Planning
    defaults: bar length relative to the largest balance; the amount and "יש לקבל" / "יש להעביר" / "מסודר" written
    under the bar; the row's big figure stays "שולם"; the "ללא משלם" row has no bar.

## Phase 2 — price fields on every item type (`0.9.5.5`)
Decided by the Product Owner on 2026-12-05, one question at a time, when he made Phase 2 the next build (`0.9.5.5`,
before the games). Every answer is the recommended option.
20. **Smart Import reads the price** from flight, hotel and insurance bookings too (as it does for Activity and,
    since C19, Transport): the total price and currency as the document shows them, checked on the review screen.
    Insurance: what the policy cost, never the coverage amount. Restaurant has no Smart Import (shelved): typed only.
21. **A hotel's price is the total for the stay**, as confirmations show it; the item page adds "≈ … ללילה" from the
    nights.
22. **"מי שילם" on an item's price** (optional, one or more participants), on every priced type. With a payer, the
    item price counts in "שולם" and in balances like an expense (equal shares, decision 4); without one it stays under
    "ללא משלם" and out of balances, as decision 11 says today. Smart Import leaves it empty.

## What this means for the next builds
- **0.9.5.2:** C13, C14, C5 (with its dedicated person page) and C7. The developer asked for mockups of C5's
  main row and person page and of C14's half-tinted cell; C13 and C7 can be specified in words.
- **0.9.5.4** (renumbered from `0.9.5.3` by the Product Owner on 2026-12-02): C6 receipts, the participant balance
  (decision 11), marking transfers as done (decisions 12–17), C19 (decision 18) and C20 (decision 19). Wherever decisions 10–12 above
  say `0.9.5.3`, read `0.9.5.4`. `0.9.5.3` became a small build of QA round 3's change requests C15–C18.
- **0.9.5.5 (Phase 2):** price fields for Flight, Hotel, Insurance, Restaurant and Activity (attractions and events), Smart
  Import reading them, and "מי שילם" on an item's price (decisions 20–22).
