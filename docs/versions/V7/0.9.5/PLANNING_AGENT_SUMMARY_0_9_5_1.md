# Beta 0.9.5.1 — summary for the Planning Agent, and what the developer needs for the 0.9.5.2 spec

**Status: 0.9.5.1 is built, on `qa` as `0.9.5.1-8f962894`, and QA round 1 of it passed (`QA_RESULTS_0_9_5_1_ROUND1.md`). Not promoted; Production still runs `0.9.4.1-3bfe2f83`. Nothing has been fixed or built since; the developer is waiting for the planning review and the 0.9.5.2 spec** (the Product Owner's instruction). Reports: `IMPLEMENTATION_REPORT_0_9_5_1.md`, `QA_BRIEF_0_9_5_1.md` (same folder); the earlier build's: `PLANNING_AGENT_SUMMARY_V1.md`, `IMPLEMENTATION_REPORT_V1.md`.

## 1. What 0.9.5.1 delivered (all four pass QA)
- **C8** an editable price on a Transport item (add and edit forms; stored in `details.amount` / `details.currency`, where Smart Import already writes; a decimal comma is a decimal; invalid or zero is refused). **QA item 9 is closed** (the row only ever showed a price Smart Import had captured; the QA items kept theirs in free-text notes; Smart Import is unchanged).
- **C9** the "הוצאה חדשה" label is centred. **C10** Games replaces "אריזה" in the bottom nav. **C11** "אריזה" is in Today's quick row (it wraps under the heading below 430 px; three links overflowed the card by 50 px at 375 px, found live).
- UI only. No rules, schema or Smart Import change. 8 new tests, the whole suite and the build are green. Commits: `25b7825`, `8f96289` (code), `62c4ae2` (docs).

## 2. What is open and decided by the Product Owner (from QA round 1 of 0.9.5.1)
- **C13** one decimal place everywhere for expense amounts. **C14** half-day tint for hotel checkout and check-in days. **C5, C6, C7** are not built and need a spec. **Attractions' price** moves to Phase 2 with Flight, Hotel, Insurance and Restaurant.
- Both new decisions are in the QA file. The two QA result files for 0.9.5 and 0.9.5.1 are in the repo and **uncommitted**; so is this summary until the Product Owner approves its commit.

## 3. What the developer found in the code, per open item — please settle these in the spec

### C13 — one decimal everywhere
Today `formatAmount()` (`src/expenses.js`) rounds to **two** decimals and drops trailing zeros (`₪6,806.14`, `$879.9`, `₪2,880`, `THB 1,200`). It feeds the hero, the per-currency line, every group and entry row, "≈ ₪…", and the Trip Center tile (via `tripTotalText`). The Transport/Activity "מחיר" row prints the stored text as is (`350 THB`) and does not use it. Stored amounts keep full precision; only the display changes. Questions:
1. **Whole numbers: `₪2,880` or `₪2,880.0`?** The examples ("₪315.1", "$879.9", "₪6,806.1") do not say. Fixed `.0` everywhere reads uniformly but is noisier on THB, which has no cents; trimming `.0` keeps today's look.
2. **Reconciliation.** Each row is rounded separately, so rounded rows can differ from the rounded total by 0.1 (the QA reconciliation of the 45-day trip passed at two decimals; at one it can drift). Round only for display and accept the drift, or round each converted entry before summing (then totals always reconcile but differ slightly from the exact figure)? The developer recommends display-only rounding.
3. **Scope:** the amount typed in the form and the settings' **rates** are not "expense amounts" — a rate like 0.11 needs more places and must keep them. Confirm the item "מחיר" row (e.g. `79.9 USD`) follows the same rule or stays as typed.

### C14 — half-day tint
Today the month and trip calendars tint a day **by night** (`nightStay(stays,key)`: `start <= day < end`), so the check-in day is a full tint and the **checkout day has no tint at all** (23 Feb on the 45-day trip). The week view does not tint cells: it shows a stay header with a coloured stripe per stay (`wk-stay`), and the day view a dot and the hotel's name. The month and trip views share one cell function. Questions:
1. **Which views, and what does "half" mean in the week and day views**, which have no cell to tint? The QA wording says "month, week and trip views"; a half-tint is natural only in the grid cells.
2. **Which half is which in RTL.** "Morning" on the reading-start side (the right) and "afternoon" on the left is the developer's assumption.
3. **The half is fixed (morning / afternoon), not computed from the real checkout and check-in times** (a hotel imported with check-out at 11:00 and check-in at 15:00 gets the same halves as one without times). Confirm.
4. **A same-day stay** (check-in and checkout on one date, no night) and **a day with two hotels' checkout and check-in**: both halves in their own colours, no overlap. Rental cars and other non-hotel stays keep their own lane in the strip and are not tinted today; confirm they stay out of this.
5. Today's "stay-start / stay-end" rounded corners on the first and last cell probably need re-thinking with the halves.

### C5 — משתתף view by payer (the rule changes)
The data is there (`paidBy[]`, `covers[]`, item-sourced costs with no payer). The spec needs explicit rules:
1. **How is an expense with more than one payer counted per payer** — the full amount under each, or an equal share? ("A shared expense counts under each payer and each beneficiary" can mean the full amount or a share. Full amounts under each person make the people's figures add up to more than the hero total; shares would add up to it. Phase 1 deliberately has no splitting.)
2. **"Paid" vs "for"** figures: are both shown on the main row (the proposal: "paid ₪X · for ₪Y" with a bar on the paid amount)? Which is the sort key?
3. **Item-sourced costs (activity and Transport prices) have no payer**: listed under "for" only, or in an "unassigned payer" row? And the existing "כולם (משותף)" group: kept?
4. **Inactive participants** who paid something (they can be deactivated but not deleted): listed or hidden?
5. **A currency with no rate** per person ("ללא שער" notes), and whether the main switcher keeps the name "משתתף" and its other two modes unchanged.
6. **The dedicated page:** a new route reached by tapping a person's row, listing the expenses that person paid and the ones that are for them, each row opening the expense or item as in the dashboard. The back path returns to the switcher state (the developer will keep the mode).

### C6 — receipts on the expense form
**A rule fact the spec must decide on:** `storage.rules` allow only `trips/{tripId}/sources/{sourceId}/{fileName}`; there is **no path for an expense**. Two ways, both small, with different consequences: (a) **store the receipt under `sources/{expenseId}/…`** — no rules change, no Storage rules deployment, the existing access check (Owner or Editor of the trip) applies as it is; (b) a **new `trips/{tripId}/expenses/{expenseId}/…` path** — cleaner, but a `storage.rules` change that must be deployed to Firebase (a step outside the Netlify deploy, and a hard-to-reverse one on the Product Owner's account). The developer recommends (a). Other points to settle:
1. **One receipt per expense** (the proposal) or several (a list in the record).
2. **Capture:** a camera button plus "choose a file or a picture"; the 0.9.2 game's photo flow already has a camera capture with a file-picker fallback and a **local photo store that uploads when back online** — reusing it would give offline capture for free; confirm it is wanted.
3. **Limits and types:** image and PDF; the item-document limit today is 15 MB; whether to downscale phone photos before upload.
4. **Viewing:** an inline image / PDF viewer opened from the expense form and the dashboard row (a small icon on rows that have a receipt?).
5. **Lifecycle:** deleting the expense deletes the file; "מחיקת נתוני הטיול" must delete the receipts too (the erase calls `deleteAllAttachments(tripId)`, which deletes the file of every `sources` record by its `storagePath` and, since 0.9.2, also sweeps the game photos by the paths kept on the game's boards, which have no `sources` record. A receipt would follow that second precedent: its path kept on the expense and swept in the same function, under either path option; the developer will add that sweep and a test).

### C7 — the item page shows its linked expense(s)
`expense.linkedItemId` already links one expense to one item, so an item can have several expenses. The spec needs: **a list or a total** on the item page (Activity and Transport only, or every type — a Hotel or a Flight can have linked expenses today), **does a row open the expense form**, and **a "הוסיפו הוצאה" button on the item page that pre-links the item**. **One risk for the spec to rule on:** an Activity or Transport item with its own price **and** a linked expense are counted **both** in the dashboard (the item's price as an item-sourced entry, the expense as its own). This is intended in 0.9.5 (a linked expense is an extra cost, such as an upgrade), but a user who types the price on the item and then logs the payment as a linked expense will count it twice. C7 will make this visible on the item page; consider a sentence in the page ("מחיר הפריט" vs "הוצאות מקושרות") or a rule.

### The "everyone" quirk (QA notes: "PO to confirm")
An expense's "עבור מי: כולם" is stored as the explicit ids of the participants **active at that moment**, so **adding an active participant later turns every earlier "everyone" expense into a subset expense** (it then moves from "כולם (משותף)" to each person, with "משותף ל־N"; with C5 it would also change each person's "for" figure). Options: **(A) leave it** — it can be read as "everyone who was on the trip then"; **(B)** store "everyone" as a flag, so a late participant is included in earlier expenses too (then the figures of past expenses change when a person joins); **(C)** keep the ids but ask once when a participant is added ("include in the existing shared expenses?"). The developer would pick (A) with a note in the Hebrew help text, or (C) if the Product Owner wants control; (B) changes history silently.

## 4. Proposed shape of 0.9.5.2 (for the planning to accept or change)
- **A.** C13 and C14 (small, display only, no data change) after the answers above.
- **B.** C5 and C7 (no storage or data-model change; C5 needs the payer rules; C7 the item-page content).
- **C.** C6 (the only one with a Storage dimension; decide path (a) or (b) first).
- Phase 2 (price fields for the other five item types) afterwards. If C6 is split from 0.9.5.2, the version can ship A and B first.
The developer asks for a mockup for C5's main row and dedicated page and for C14's half-tinted cell (the same way 0.9.5 had mockups); C13, C7 and C6 can be specified in words.

## 5. State of the test data and the repository
- **Demo trip "טיול דמו · תאילנד":** carries the 0.9.5 expenses plus ones added by QA and by the developer's scripted runs, including **duplicates from scripts that overlapped** (the developer's test runs, not product behaviour) and an **inactive** participant "אורח בדיקה" (no links) kept inactive so the "everyone" expenses stay everyone. **"QA ציר זמן · 45 ימים"** (10 Jan – 23 Feb 2027) is the month-view and expense trip. "QA מחיקת נתונים · בדיקה" was erased by the Product Owner and is empty except for its name and dates. **No Editor account exists yet**; every Editor check of 0.9.5 is still open.
- **Branch `version/V7`** is **55 commits ahead of `origin/version/V7` and unpushed** once this file is committed (`git push origin version/V7` from the Product Owner's machine). Production is untouched.

## 6. Questions for the Product Owner relayed through planning
1. The whole-number rule and the rounding rule of C13 (§3). 2. The "everyone" quirk: A, B or C. 3. C6: path (a) or (b), one or several receipts. 4. Whether to let the 0.9.5.2 ship without C6.
