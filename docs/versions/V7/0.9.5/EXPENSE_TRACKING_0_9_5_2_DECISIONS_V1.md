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
   full amount, with who else paid. This is a display split, not settling up: nobody owes anybody.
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

## What this means for the next builds
- **0.9.5.2:** C13, C14, C5 (with its dedicated person page) and C7. The developer asked for mockups of C5's
  main row and person page and of C14's half-tinted cell; C13 and C7 can be specified in words.
- **0.9.5.3:** C6 receipts.
- **Phase 2 afterwards:** price fields for Flight, Hotel, Insurance, Restaurant and Attraction.
