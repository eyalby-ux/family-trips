# Kickoff — Beta 0.9.5.5: Expense Tracking Phase 2, a price on every item type

This is an authorized kickoff. On 2026-12-05 the Product Owner made Expense Tracking Phase 2 the next build, ahead of
the game upgrades (`0.9.6` smart 21 שאלות, `0.9.7` סיפור בהמשכים and Bingo, `0.9.8` Smart Packing List). He decided
its open points one at a time; the record is the attached `EXPENSE_TRACKING_0_9_5_2_DECISIONS_V1.md`, decisions
20–22. Phase 2 itself was accepted long ago (`FAMILY_TRIPS_EXPENSE_TRACKING_SCOPE_V1.md`, `V4`).

**Attached (from the planning project):** `EXPENSE_TRACKING_0_9_5_2_DECISIONS_V1.md` (decisions 1–22) and
`MVP_DELIVERY_PLAN_CURRENT_STATE.md` (`V211`). No mockup: the changes reuse screens that exist (Transport's "מחיר"
group, the expense form's "מי שילם", the "עלויות" card); they are specified in words below.

## 0. Before starting

- Copy this kickoff and its attachments into `docs/versions/V7/0.9.5/` and commit them, documentation only, before
  any code, with the plan at `docs/roadmap/MVP_DELIVERY_PLAN_CURRENT_STATE.md`.
- Production and `qa` both run `0.9.5.4-ab73044d`; `origin/version/V7` is at `31ccf4d`, nothing unpushed. Push only
  when the Product Owner tells you to.
- Checked by planning against the repository at `31ccf4d` (read only):
  - `TYPE_FIELDS` (`src/ingestion.js` ~33): only `car` has `'price'`. `activity` has none, so an Activity (attractions
    and events) has no price on its form, although Smart Import fills `details.amount`/`details.currency` for it.
  - `PRICED_ITEM_TYPES = ['activity','car']` (`src/expenses.js` ~10); `costEntries()` (~91) turns each into an entry
    with `payerIds:[]` and `forIds` from `participantScope`/`participantIds`.
  - `priceFromForm()` / `withPrice()` and the "מחיר" group in `proposalFields()` (`src/v5-app.js` ~2016–2045, C8):
    add and edit forms only (`price:true`); the Smart Import review form doesn't show a price.
  - Smart Import: `smart-import-schema.mjs` asks for `amount`/`currency` on Activity (~189) and Transport (~292) with an
    exact-or-empty rule; the hotel schema (`hotelImportSchema`, ~66), the flight prompt and the insurance prompt (~227,
    which reads `sum_insured`, a coverage limit) ask for no price. Adapters: `smart-import-adapter.js` (hotel),
    `flight-import-adapter.js`, `insurance-import-adapter.js`, `activity-import-adapter.js` (maps `amount`/`price`).
  - `participantAssignments()` (`src/operational-data.js` ~662) blocks deleting a participant named in items,
    expenses and transfers.

## 1. A price on every item type

- Add the "מחיר" group (amount + currency, `priceFromForm()`, stored in `details.amount` / `details.currency` as
  today) to the add and edit forms of **Flight, Hotel, Insurance, Restaurant and Activity**, as Transport has it.
  `PRICED_ITEM_TYPES` becomes all six types (`ITEM_DOMAIN` already maps them).
- **Hotel (decision 21):** the price is the total for the stay. On the item page, under the "מחיר" row, show
  "≈ THB 3,680 ללילה" (the total divided by the nights between check-in and check-out dates) when there are two
  nights or more.
- **Insurance:** the price is what the policy cost, never the coverage amount ("סכום ביטוח" stays where it is).
- **Flight:** the total for the booking, all passengers. **Restaurant:** typed only (its Smart Import is shelved).
- The item page's "מחיר" row and the "עלויות" card's "מחיר הפריט" (C7) now appear on every type with a price; C18's
  "סה״כ לפריט" rule is unchanged.

## 2. "מי שילם" on an item's price (decision 22)

- Under the price, an optional **"מי שילם"**: the same participant multi-select as the expense form, empty by
  default, active participants. Stored beside the price, e.g. `details.paidBy` (participant ids). Cleared when the
  price is cleared. Applies to all six types, Transport and Activity included.
- In `costEntries()`, an item price with a payer gets `payerIds` from it; without one, `payerIds:[]` as today.
- **With a payer, the item price behaves like an expense** everywhere: it counts in that person's "שולם" (equal
  shares among payers), in the משתתף view, and in balances (equal shares among the covered people, the item's
  specific participants or everyone active). **Without a payer** it stays under "ללא משלם", left out of balances and
  named under the balance card, exactly as today.
- On the person page, an item price with a payer lists under "שולם" with the other entries, its row opening the item.
- `participantAssignments()` also counts a participant named in an item price's "מי שילם".
- Smart Import never fills "מי שילם".

## 3. Smart Import reads the price (decision 20)

- **Hotel, Flight, Insurance:** extend each prompt/schema with `amount` and `currency` under the same rule Activity
  and Transport use: exactly what the document shows, empty when it shows no price, "0" only for an explicit zero.
  Hotel: the booking total (taxes included when the document gives a total). Flight: the booking total for all
  passengers. Insurance: the premium paid, never `sum_insured`.
- Map them in the hotel, flight and insurance adapters to `details.amount` / `details.currency`, not into notes.
- **The review screen shows the price** (amount and currency, editable, with the same "מחיר" group) for all six types,
  so a wrong reading is fixed before saving. Activity and Transport gain it on the review screen too.
- This changes the Smart Import server function: keep its existing tests passing, add cases for the new fields, and
  say in your report how the function was deployed with the `qa` build.

## 4. Existing data

No migration. Existing items without a price stay without one. A cost the family already logged as an expense
linked to an item (for example a hotel's base price, before Phase 2) stays as it is: the "עלויות" card's two
labels ("מחיר הפריט" and "הוצאות מקושרות") show both, and the family deletes whichever is a duplicate. No automatic
check (decision 6).

## 5. Quality gate and deployment

Add `tests/beta-0-9-5-5.mjs`, registered in `package.json`:
- The price field on the add and edit forms of each of the six types; `PRICED_ITEM_TYPES`; a hotel's "≈ … ללילה".
- "מי שילם": stored with the price, cleared with it; an item price with a payer counts in "שולם", the משתתף view and
  balances; without a payer it stays under "ללא משלם"; a participant named only there can't be deleted.
- Smart Import: hotel, flight and insurance fixtures with and without a price map to `details.amount` /
  `details.currency` (insurance ignores `sum_insured`); the review screen shows and saves an edited price.
- Renders: a hotel item page with the price and the nightly line; a person page with an item price under "שולם".

Run the full gate (`npm run check`, the full suite, the production build) and deploy to `qa` as
**`0.9.5.5-<build-hash>`**. **Don't promote it to Production.** Write the implementation report, a QA brief and a
short summary for planning in `docs/versions/V7/0.9.5/`.

## 6. Report back

- Commits and the build identifier; how the Smart Import function change was deployed and tested.
- What was built for sections 1–3, and every new Hebrew string.
- Anything in this prompt that didn't fit the code.
- The QA data the next round needs on the 45-day trip: a priced hotel paid by one person, a priced flight with no
  payer, an insurance policy with a price, a restaurant with a price, and a Smart Import of a priced hotel or flight
  booking (QA will need a real document).
