# Beta 0.9.5.5 — summary for the Planning Agent

**Status: built and on `qa` as `0.9.5.5-a5b002a9`, waiting for QA; not promoted** (Production runs `0.9.5.4-ab73044d`). Full gate green. No rules or data-model change; **the Smart Import function changed** and is on the `qa` deploy only. Built from the 0.9.5.5 kickoff, decisions 20–22 and plan V211 (committed first, `90930b3`). Reports: `IMPLEMENTATION_REPORT_0_9_5_5.md`, `QA_BRIEF_0_9_5_5.md` (same folder).

## What shipped
**A price on every item type:** Flight, Hotel, Insurance, Restaurant and Activity get Transport's "מחיר" group on their add and edit forms; all six count in עלות הטיול in their domain; the item page's "מחיר" row and the card's "מחיר הפריט" appear on each. **A hotel's price is the stay total and its page adds "≈ … ללילה"** (two nights or more). **"מי שילם" on a price** (optional, all six types, stored beside the price): with a payer the price counts in that person's "שולם", the משתתף view and the balances like an expense (equal shares among payers and among the covered people); without one it stays under "ללא משלם" and out of the balances, as before; it lists under "שולם" on the person page, a named participant cannot be deleted. **Smart Import reads the price** from hotel, flight and insurance bookings (the hotel and insurance prompts through the existing `fields` keys `amount` / `currency`, the flight schema through two new required strings), mapped to `details.amount` / `details.currency`, never to the notes; the **review screen shows the price (and "מי שילם") for all six types** and saves an edit.

## Verification
11 new tests (the six types' forms rendered, the payer's effect on שולם / the משתתף view / balances, renders of the item page and the person page, adapter fixtures with and without a price, the schema and prompt pins) and a live pass on `qa` (a priced hotel paid by one person: the nightly line, her "שולם", the balances; a restaurant, an insurance policy and a flight created with prices; the hero reads ₪9,045.1). **How the function was deployed:** with the `qa` site deploy (the CLI hashed 3 functions and uploaded the one that changed). **Not verified:** the model's reading of a real hotel, flight or insurance document — it needs a real document and an authenticated call; the prompt wording is exactly the part QA must exercise (the brief asks for three real documents).

## For planning to look at
1. **A multi-leg flight booking becomes one item per leg, so the booking total goes on the FIRST leg only** (the kickoff says "the booking total"; on every leg it would be counted once per leg). If planning wants it split across legs or asked per leg, that is a decision.
2. **The assignments count:** an item price's payer is counted inside `participantAssignments().expenses` (an item price with a payer acts like an expense), not as a new key.
3. **Real documents for QA:** hotel, flight and insurance confirmations that show a price (and an insurance one that also shows a coverage amount, to prove the premium is read, not the coverage).
4. **Prompt risk:** a hotel document that shows several totals (room, taxes, deposit, balance due) or only a per-night rate is the likely place for a wrong reading; the prompt says total for the stay, never a night rate, never a calculated number, and the review screen lets the person correct it.

## State
- Commits since the last push (`origin/version/V7` at `31ccf4d`): `90930b3`, `a5b002a` and this version's documents. **Unpushed.**
- QA data: the 45-day trip holds a priced hotel with a payer, a priced flight with no payer, an insurance policy with a price and a restaurant with a price (details in the report).
- Next: QA on `0.9.5.5`; then `0.9.6` (smart 21 שאלות) on the planning's kickoff.
