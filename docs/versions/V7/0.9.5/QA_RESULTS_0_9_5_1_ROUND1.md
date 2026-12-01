# 0.9.5.1 — QA round 1 results and requests for the Development Agent

Date: 2026-12-01. Build tested: `0.9.5.1-8f962894` on `qa` (not promoted; Production runs `0.9.4.1-3bfe2f83`). Full log: `PO_DECISIONS_0_9_5.md` (same folder). Earlier round: `QA_RESULTS_0_9_5_ROUND1.md` (0.9.5-8ce1bf6d).

## Result

All checks in this round pass. The item 9 finding (Transport price row) is closed. Change requests C5, C6 and C7 are not built and stay open for the planning agent. C13 and C14 are new.

## Results

| Check | Result |
|---|---|
| Build check: Settings → אודות shows `0.9.5.1-8f962894` | PASS |
| C10: bottom navigation reads היום · ציר הזמן · + · מרכז הטיול · משחקים | PASS |
| C11: quick-access row reads משימות · קניות · אריזה | PASS |
| C9: "הוצאה חדשה" label is centred in its button | PASS |
| C8: a typed Transport price (100 USD) saves, and "פרטים נוספים" shows "מחיר 100 USD" | PASS |
| Item 9 finding (Transport price row) | CLOSED (confirmed by the C8 check above) |
| Before/after groups in עלות הטיול → יום (Demo trip): "לפני הטיול" at the top, "אחרי הטיול" at the bottom | PASS |
| "QA ציר זמן · 45 ימים" in ציר הזמן: four views (טיול, חודש, שבוע, יום); month view opens on January 2027 | PASS |
| 45-day month arrows: back disabled in January, forward disabled in February (the trip's last month) | PASS |
| 45-day expense dashboard (תחום): hero ₪6,806.14 reconciles to its six domains | PASS (decimal display: see C13) |
| Regression (the "+" menu, the task form, "קישור מסמך לפריט", the timeline count buttons, Trip Center tiles, the participants page) | PASS |

## Decisions made during this round (PO, 2026-12-01)

- **Attractions go to Phase 2**, with Flight, Hotel, Insurance and Restaurant. No price field for these in this round.
- **Expense amounts show one decimal place** everywhere (C13).
- **Checkout and check-in days are half-tinted**: the morning half with the hotel being left, the afternoon half with the new hotel, and no overlap (C14).

## Change requests for the next build

1. **C5 — משתתף view by payer.** The main view groups by who paid, showing how much each person paid, plus the expenses each person is for. A dedicated page gives the full detail. A shared expense counts under each payer and each beneficiary. Item 6's משתתף check stays open until this is built. (Planning agent to write the spec; the developer has the PO's decision.)
2. **C6 — receipts on the expense form.** Attach a receipt by camera or by picking a file or picture. Proposed: one receipt per expense (PO to confirm with the planning agent).
3. **C7 — item links to its expense.** The item page (Activity or Transport) shows the linked expense. Spec open: what the item page shows, and whether it opens the expense (planning agent to decide).
4. **C13 — one decimal everywhere.** Every expense amount shows one decimal place (for example ₪315.1, $879.9, ₪6,806.1).
5. **C14 — half-day tint on checkout and check-in days.** A checkout day shows its morning half with the hotel being left. A check-in day shows its afternoon half with the new hotel. A day with both shows both halves with no overlap. Applies to the month, week and trip views. Example: 23 Feb on the 45-day trip (checkout, no check-in) currently shows no tint; expected: morning half tinted with the hotel left.

## Phase 2 (known limits, not in this round)

- Price fields for Flight, Hotel, Insurance, Restaurant and Attraction. Their costs go in through an expense, optionally linked, until Phase 2.

## Notes for the development agent

- **Expense quirk, by design (developer):** adding an active participant turns earlier "everyone" expenses into subset expenses. Left unchanged in 0.9.5. PO to confirm the intent before the next expense round.
- **Test data:** the demo trip has an inactive participant "אורח בדיקה" with no links, a priced and an unpriced Transport item, payers with only shared expenses, expenses before and after the trip, an unused EUR rate, and some scripted duplicate expenses from the developer's test runs. The 45-day trip "QA ציר זמן · 45 ימים" (10 Jan – 23 Feb 2027) has four participants, THB and USD, a priced train, and expenses in every domain before and after the trip.
- **Not prepared:** an Editor account that can sign in (needs a real second account), a Transport price that exists only in a Smart Import note, and a currency showing "ללא שער".
- **Branch:** unpushed; 54 commits ahead of origin before this round's docs. Production untouched.

## Round status

Round 1 for 0.9.5.1 is complete. The next round needs C13 and C14, and C5–C7 when planning has specified them.
