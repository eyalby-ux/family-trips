# Beta 0.9.5 Expense Tracking, Phase 1 — summary for the Planning Agent

**Status: built and deployed to `qa`, waiting for QA on real phones. Not promoted.** Build **`0.9.5-8ce1bf6d`** on the `qa` alias (commit `8ce1bf6`); Production still runs `0.9.4.1-3bfe2f83`. Built from `PROMPT_FOR_CLAUDE_CODE_0_9_5_EXPENSE_TRACKING_PHASE_1_KICKOFF_V1.md`, scope `V5` and the two mockups, all copied into `docs/versions/V7/0.9.5/` and committed before any code (kickoff §0). Full detail: `IMPLEMENTATION_REPORT_V1.md`; QA instructions: `QA_BRIEF_V1.md` (same folder). The full gate (`npm run check`: syntax, the whole suite, production build) is green on this build. **No `firestore.rules`, storage-rules or function change.**

## What shipped (kickoff §2–§6)
- **A new freestanding expense record** in a new synced collection `expenses` (`SYNCED_COLLECTIONS`, `EMPTY`, `normalizeOperationalState`): `amount, currency, domain, linkedItemId, date, label, paidBy[] (never empty), covers[]`. The domain is one of the eight; a linked item sets and locks it. Erasing a trip's data clears expenses and currencies; a payer or covered participant counts as assigned (deactivate, never delete); a deleted linked item leaves the expense, shown unlinked.
- **Quick-add from "+":** a "הוצאה" tile next to "משימה"; the form follows mockup frames A–D. "אני" = the active participant whose e-mail matches the signed-in user; with no match there is no default and **save stays disabled until a payer is ticked**. Linking an item locks the domain and pre-fills the description. Tapping a freestanding dashboard row edits it (with a delete); an item-sourced row opens the item.
- **Item picker generalized:** the markup of "קישור מסמך לפריט" is now one shared function, `itemPickGroups()`, used by both pickers; what was typed in the expense form survives the picker.
- **Currency settings:** "מטבעות ושערי חליפין" after "משתתפים", **open to Owner and Editors**; the home currency fixed, one editable rate per other currency (`1 CODE = X ₪`), a delete that is blocked while an expense uses the currency, and "+ הוספת מטבע" (20 presets, or any 3-letter code). **Stored as `trip.currencies:[{code,rate}]` in `TRIP_NESTED_FIELDS`** — it fits the existing rules for Editors, needs no new collection and defaults to `[]` on older trips.
- **Transport's price** now shows as a "מחיר" row in the same "פרטים נוספים" shape as an Activity's (display only; no schema or Smart Import change).
- **"עלות הטיול":** a Trip Center tile showing the running total (`₪0` when empty) opening a page with a hero total, the actual amounts per currency, a תחום / משתתף / יום switcher and folded rows with a proportional fill that expand in place to every entry (item prices, freestanding and linked expenses). Conversion uses the settings' rates only.

## Decisions on the open points (kickoff §9) — for planning to accept or change
1. **Subset expenses in "משתתף":** as proposed — "כולם (משותף)" for everyone, each covered participant gets the full amount with a "משותף ל־N" note; the hero counts it once, so groups need not add up to it. No equal split.
2. **Item-sourced costs in "משתתף":** for the item's `participantIds` (scope "specific") else everyone; no payer.
3. **"יום":** day N from the trip start; "לפני הטיול" first, "אחרי הטיול" last, "ללא תאריך" after it.
4. **A currency with no rate:** the original amount shows with "ללא שער", is left out of the home total, and the hero says "לא כולל N סכומים במטבע ללא שער"; an expense cannot be saved in a currency outside the settings. Never a guessed rate.
5. **Copy:** all new Hebrew text is listed in the report for the Product Owner to review.
Also decided by me: the tile shows a plain `₪0` with no costs; entries inside a group are chronological with no cap; the form's default currency is the latest expense's, else the first foreign currency, else ₪; a new expense's default domain is "אוכל".

## Where the build differs from the documents
- `participantAssignmentField()` was not reused as such (its options differ from the mockup's "אני / נבחרים" and "כולם / נבחרים"); `participantCheckboxes()` and the select-plus-hidden-picker mechanism were. `sourceLinkModal()` was generalized as above. `participantRow()`'s blocked-bin shape was reused for currencies.
- The item page's price row is in `additionalDetailsBlock()`, not `activitySummaryBlock()` (that one is only on the Smart Import review screen), so Transport's price went there.
- `participantAssignments()` gained an `expenses` count; five older test files had pins that moved and were updated (the "+" tile bar, the synced-collection list, the price-row gate, the assignments shape, one 0.9.4.1 wiring pin and its version check). No behaviour of the older features changed.
- Restaurant, Hotel, Flight and Insurance still have no price of their own (Phase 2), so a restaurant item never appears as an item-sourced row.

## Verification
- **`tests/beta-0-9-5.mjs`, 21 tests:** the pure model (parsing, rates, "אני" incl. no match, `buildExpense`, entries, totals with mixed currencies, the three groupings, deleted linked items, participant assignments, the sync and storage facts, **rules file untouched**) and **renders of the real view source** (the form unlinked, linked, no match and editing; the picker; the dashboard in all three modes with a row expanded; the currency page with blocked and working deletes), plus wiring pins.
- **Live on `qa`**, desktop page, scripted clicks, on the "טיול דמו · תאילנד" trip: the currency page (add, bad rate, bad code, edit a rate, blocked deletes), the "+" tile and the form (no-match payer, save disabled then enabled), linking with the typed values kept and the domain locked, the Trip Center tile, the dashboard in תחום / משתתף / יום with a row expanded and the numbers checked by hand (total ₪928 for THB 1,700 · $80 · ₪470), the edit form from a row, blocked bins. No sideways scroll.
- **Not verified:** the look and feel on a phone; **item-sourced rows and Transport's "מחיר" row live** (the demo trip has no priced item; both are covered by tests only); two-device and offline sync (it rides the existing generic collection sync); an Editor account; the trip erase. QA's brief covers all of these.

## Data left on a real trip
On the demo trip (the former "QA ציר זמן · 14 ימים", renamed "טיול דמו · תאילנד") the developer added THB and USD rates and **five sample expenses (₪928)**; the Product Owner asked to keep them. They live in the shared account, so the Production app (still without this version) just ignores the new collection and field.

## Commits (on `version/V7`)
`67a3411` delivery plan V193 (replaces V182) · `f0b50ff` kickoff, scope and mockups · `8ce1bf6` the build · `ec8aa24` report and QA brief. The branch is **50 commits ahead of `origin/version/V7` and unpushed** (`git push origin version/V7` from the Product Owner's machine); this summary adds one more when committed.

## For planning
1. **Next step is QA on real phones** with a trip that has four or more participants, one whose e-mail matches the tester's, tested as Owner and as Editor. Promotion only on the Product Owner's explicit instruction after QA.
2. **Phase 2 candidates, none started:** price fields for Hotel, Flight, Insurance and Restaurant (the dashboard already merges any new item-sourced cost the way Activity's and Transport's are), then settling up and a rate service only if wanted.
3. **Questions worth putting to the Product Owner after he has used it:** whether subset expenses should split equally instead of counting in full per person, whether "₪0" or an empty-state hint belongs on the tile, and whether a small cap or "+N more" is needed inside long groups.
