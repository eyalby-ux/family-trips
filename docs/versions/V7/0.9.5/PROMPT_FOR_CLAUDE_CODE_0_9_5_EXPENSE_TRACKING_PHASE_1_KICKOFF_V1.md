# Kickoff — Beta 0.9.5: Expense Tracking, Phase 1

This is an authorized kickoff. It **replaces** `PROMPT_FOR_CLAUDE_CODE_EXPENSE_TRACKING_PHASE_1_KICKOFF_V1.md`
(drafted 2026-10-18, never sent). Since that draft, `0.9.1`–`0.9.4.1` have all shipped, so this version was
re-checked against the current repository, last on 2026-11-26 at `version/V7` `4625662`, after `0.9.4.1`
went live: every function, constant and file it names below still exists as described. The feature
itself is unchanged: the Product Owner's design is in the scope document and two mockups listed below. Four
gaps found during that re-check were put to the Product Owner directly on 2026-11-23 and are now decided
(marked **PO decision, 2026-11-23** below): where the dashboard lives, who the default payer is, how a saved
expense is edited or deleted, and who may edit the currency settings. A short list of smaller points is
left open with proposed defaults in section 9. Build against those defaults and say in your report what you
did with each one.

**Attached (all from the planning project):**
- `FAMILY_TRIPS_EXPENSE_TRACKING_SCOPE_V1.md` (`V5`, which also records the four decisions below). Read it
  in full before starting. This prompt says what to build; the scope document says why.
- `MOCKUP_EXPENSE_TRACKING_DASHBOARD_V1.html`/`.md`: the dashboard, approved by the Product Owner.
- `MOCKUP_EXPENSE_ENTRY_AND_SETTINGS_V2.html`/`.md`: the "+" menu tile, the expense form (unlinked, linked
  to an item, "מי שילם" expanded) and the currency-settings page. Formally still marked draft, but every
  decision in it is final. Build against it as it is, unless something in the source makes a detail
  unworkable; in that case, say so in your report instead of quietly changing it.
- `MVP_DELIVERY_PLAN_CURRENT_STATE.md` (`V193`), for section 0.

## 0. Repository catch-up

- Your `docs/roadmap/MVP_DELIVERY_PLAN_CURRENT_STATE.md` is at `V182`. The attached copy is `V193`, already
  verified; it records `0.9.3.x`–`0.9.4.1` and the planning of `0.9.5` and `0.9.6`. If a newer
  revision reaches you with the kickoff, commit that one instead. Please commit it as it is, in
  its own documentation-only commit, replacing your `V182` copy.
- Copy this kickoff and its attachments into `docs/versions/V7/0.9.5/` and commit them, documentation only,
  before any code: this prompt, `FAMILY_TRIPS_EXPENSE_TRACKING_SCOPE_V1.md` (`V5`),
  `MOCKUP_EXPENSE_TRACKING_DASHBOARD_V1.html`/`.md` and `MOCKUP_EXPENSE_ENTRY_AND_SETTINGS_V2.html`/`.md`.
  That way the design this version is built against stays in the repository next to its implementation
  report and QA documents.
- Production runs `0.9.4.1-3bfe2f83` (deploy `6b084b9cb47feb0161e6e226`, 2026-11-26), the timeline
  redesign, closed after three QA rounds. `qa` is free for `0.9.5`. Build on top of `4625662` (or later) in
  your own commits. `0.9.5` doesn't need to change the timeline view; if you find it does, say so instead of
  mixing it in.
- `origin/version/V7` is still at `f1faa4c`; the 46 local commits after it are waiting for the Product Owner
  to push from his own machine. That push is not part of this task.
- **Trip Center changed in `0.9.4.1`:** the flights and hotels counts on the timeline now open מרכז הטיול on
  that category (P94.1-P4). Add the "עלות הטיול" tile (section 6) without changing that behaviour.

## 1. What this candidate is

Expense Tracking, Phase 1: seeing what a trip cost. It does not include splitting costs or settling up.
Five parts: a new freestanding expense record (section 2), a quick-add form launched from the global "+"
(section 3), a per-trip currency-settings page (section 4), a display fix for Transport's already-captured
price (section 5), and the "עלות הטיול" dashboard, reached from a new Trip Center tile (section 6).

**Out of scope** (see the scope document's "Non-goals" and "Phase 2"): settling up or balances owed; a live
exchange-rate service or per-expense historical rates; a separate bulk-entry screen; and new cost fields on
Hotel, Flight, Insurance and Restaurant. Those four are wanted, but each is its own later Phase 2 candidate.

## 2. Data model: a new `expenses` collection

A new record type, not an item:

- `amount` (number) and `currency` (a code from the currency settings, section 4; always includes the home
  currency, ILS).
- `domain`: one of `לינה`, `טיסות`, `תחבורה`, `פעילויות`, `ביטוח`, `אוכל`, `קניות`, `אחר`. Chosen by hand,
  except when `linkedItemId` is set: then it is filled from the linked item's type and locked (`hotel`→`לינה`,
  `flight`→`טיסות`, `car`→`תחבורה`, `activity`→`פעילויות`, `insurance`→`ביטוח`, `restaurant`→`אוכל`).
  `קניות` and `אחר` have no item type; they are freestanding only, by design.
- `linkedItemId` (optional): any existing item, any type. It is for costs that come after the item exists
  (an upgrade, a resort fee), not for an item's own base price. See the scope document's "How double-entry
  is avoided": this is a rule for the wording and placement of the field, not a check in code.
- `date`: defaults to today.
- `label`: short free text. Filled from the linked item's title when an item is linked, still editable.
- `paidBy[]`: participant ids, **never empty**. Default: see section 3.
- `covers[]`: participant ids this expense is for. Default: everyone on the trip.

**Storage and sync, confirmed against the current source.** The scope document does not cover this, so it
is spelled out here:

- Add `['expenses','expenses']` to `SYNCED_COLLECTIONS` (`src/operational-data.js`) and `expenses:[]` to
  `EMPTY` (`src/v5-app.js`), so expenses sync between devices and users, offline and on reconnect, like
  every other per-trip list.
- `firestore.rules` already allows any trip subcollection for anyone with trip access
  (`match /{subcollection}/{docId}`), so **no rules change is needed. Please don't change the rules.**
- Make sure erasing a trip's data (Owner-only since `0.9.3.1`) also clears expenses and the currency
  settings.
- **Participants:** an expense that names a participant in `paidBy[]` or `covers[]` counts as an assignment
  in `participantAssignments()`. That way `participantRow()`'s existing blocked-delete applies, and a
  participant who appears on an expense can be deactivated but not deleted.
- **Linked items:** if a linked item is later deleted, the expense stays. It shows as unlinked, with its own
  label and its last domain, and it must not break the dashboard.

## 3. Quick-add form, launched from "+"

Add a "הוצאה" tile to the global "+" menu (`intakeModal()`), next to `taskChoice`, the same way "משימה" was
added in `0.7.1`. It opens a new form. Field order and reveal behaviour follow
`MOCKUP_EXPENSE_ENTRY_AND_SETTINGS_V2.html` frames A–D: amount and currency, "קשר לפריט" (optional), domain
(locked once an item is linked), date, description, "מי שילם", "עבור מי", save. Follow `simpleFormModal()`'s
conventions (field and field-label structure, the required-field note, form-actions). No new form styling.

- **Item picker.** Reuse `sourceLinkModal()`'s markup pattern: one fieldset per item type, radio rows with
  the title and date. Checked against the source, that function cannot be reused as it is: it is tied to a
  document (`state.modal.sourceId`), its title is "קישור מסמך לפריט", and it marks items as "כבר מקושר".
  Generalize it or extract the shared part; don't create a new picker style. Values already typed into the
  expense form must not be lost while the picker is open.
- **"מי שילם" default (PO decision, 2026-11-23).** "אני" means the active participant whose `email`
  matches the signed-in user (`currentEmail()` in `src/cloud-store.js`; compare trimmed and lower-case).
  When there is a match, "מי שילם" defaults to "אני". When there is none, there is no default: the form
  opens the participant picker and save stays disabled until at least one payer is chosen. This replaces the
  scope document's "the trip organizer": nothing in the data links an account to a participant except the
  email.
- **"מי שילם" and "עבור מי" pickers.** Reuse `participantAssignmentField()`'s select-plus-checkboxes
  mechanism and `participantCheckboxes()` (with its `name` option), with the options from the mockup
  ("אני"/"נבחרים" and "כולם"/"נבחרים"). No new multi-select component.
- **Editing and deleting a saved expense (PO decision, 2026-11-23).** Tapping a freestanding expense row in
  an expanded dashboard group opens the same form, filled in, titled for editing, with a delete action. Use
  the same delete pattern as the task form's "מחיקת המשימה". Tapping an item-sourced row (an attraction's or
  transport's own price) opens that item's page instead.

## 4. Currency settings

Add a "מטבעות ושערי חליפין" row to `settingsHome()`'s "הטיול הנוכחי" group, after "משתתפים". It opens its
own settings page; it is not part of "פרטי הטיול ויעדים". Follow mockup frame E:

- The home currency (ILS) is listed but fixed: no rate, no delete.
- Every other currency has one editable rate, `1 [CODE] = X ₪`, and a delete action.
- A "+ הוספת מטבע" row adds a currency.
- **Who can edit (PO decision, 2026-11-23):** everyone with access to the trip, the Owner and Editors alike,
  the same as the participants page. Unlike "שיתוף הטיול", this row is not Owner-only.
- **Delete guard:** a currency used by one or more expenses cannot be deleted. Its delete button is disabled
  the same way `participantRow()` disables a participant's bin (`bin-btn blocked`, `disabled`,
  `aria-disabled`, an explanatory label and title).
- **Storage:** per trip, synced like the rest of the trip. A nested trip field added to
  `TRIP_NESTED_FIELDS` (for example `currencies:[{code, rate}]`) fits the existing rules, because Editors may
  update every trip field except `ownerUid`/`editorEmails`. If a separate synced collection suits the code
  better, use it and say why in your report.

## 5. Transport price display fix

Transport (`car`) already has `details.amount`/`details.currency` from Smart Import
(`src/transport-import-adapter.js` lists them), but it is never shown. The only place that renders a price is
`activitySummaryBlock()`, and `additionalDetailsBlock(item)` still begins
`if(item.type!=='activity')return ''` (checked 2026-11-23). Show Transport's price on its item page in the
same shape as Activity's "מחיר" row. Display only: no schema or Smart Import changes.

## 6. Dashboard "עלות הטיול" and its entry point

**Entry point (PO decision, 2026-11-23):** a new "עלות הטיול" tile in Trip Center's tile row (the
`operational` array in `center()`, next to משחקים ופעילויות / ציוד / הכנות / קניות). Where the other tiles
show a count, this one shows the trip's running home-currency total, for example `₪5,840`. With no costs
yet, show `₪0` or an empty-state hint (your choice; say which).

**The page itself**, following the approved dashboard mockup:

- A hero card: the home-currency total, with the actual amounts in their original currencies underneath
  (`THB 94,200 · $120 · €45`, wrapped in `<bdi dir="ltr">`).
- A chip switcher, `תחום` / `משתתף` / `יום`, choosing the grouping of the one list below it.
- One reusable folded row per group, with a proportional fill. Tapping a row expands it in place and lists
  every entry inside it on its own row with its own cost. That includes item-sourced costs (Activity today,
  Transport after section 5), freestanding expenses, and freestanding expenses linked to an item.
- Expanding a participant shows a **flat list** of that participant's entries, each tagged with its domain.
  No second level of grouping.
- **Conversion** uses the rates from section 4 only. No live lookup and no per-expense historical rate.

The approved mockup leaves two small questions open on purpose: the exact wording of a row's sub-line once
there is real data, and sort order and overflow inside a group that holds many entries. Build something
sensible for both (chronological order is a fine default) and say what you chose.

## 7. Quality gate and deployment

Add a new suite, `tests/beta-0-9-5.mjs`, registered in `package.json`'s `test` and `check` scripts like the
`0.9.x` suites before it. It should cover:

- The expense data model and its sync: the `SYNCED_COLLECTIONS` entry, the `EMPTY` default, offline add and
  sync on reconnect, and trip-data erase clearing expenses and currencies.
- The form: domain auto-fill and lock when an item is linked; the label pre-fill; "מי שילם" never empty;
  the email-match "אני" default, including the no-match case where save stays disabled; and the
  "נבחרים" reveal for both pickers.
- Edit and delete from the dashboard row; an item-sourced row opening the item page.
- Currency settings: add, edit a rate, delete; the delete guard while a currency is in use; Editor access.
- Participant delete blocked while the participant appears on an expense; a deleted linked item leaves the
  expense intact.
- Transport's price row.
- The dashboard's merge and totals for all three groupings, including mixed currencies, item-sourced costs,
  and linked and unlinked freestanding expenses; the Trip Center tile's total.

Run the full gate (`npm run check`, the full test suite, the production build). Deploy to the fixed `qa`
alias as **`0.9.5-<build-hash>`**. The October draft said `0.8.3`; that is out of date because this is now
Beta 0.9's fifth candidate. **Do not promote to Production.** Promotion follows the Product Owner's QA
rounds on real phones, the same as `0.9.4`. Put this version's own documents (implementation report, QA
brief, and so on) in `docs/versions/V7/0.9.5/` next to the design files from section 0, following `0.9.4`'s
layout.

## 8. Report back

- Commits (hashes and messages) and the build identifier.
- What was built for each of sections 2–6.
- Where you stored the currency settings, and why (section 4).
- How you generalized the item picker (section 3).
- What you did with each point in section 9.
- Anything in the scope document or mockups that did not match the source. Name it explicitly if any of the
  reused pieces did not fit as described: the item-picker markup, `participantAssignmentField()`,
  `participantCheckboxes()`, `participantRow()`'s blocked bin, `activitySummaryBlock()`'s price row,
  `participantAssignments()`.

## 9. Smaller open points: proposed defaults, build against them and report what you did

None of these block the build.

1. **"משתתף" grouping for expenses that cover only some participants.** Proposed: an expense whose
   `covers[]` is everyone sits under "כולם (משותף)", as in the mockup. One that covers a subset appears in
   each covered participant's group at its full amount, with a small "משותף ל-N" note. The hero total
   counts it once, so the participant groups will not always add up to the hero total; this is intended.
   Splitting the amount equally is the alternative. If you think it reads better, say so; don't switch
   silently.
2. **Item-sourced costs in "משתתף".** Proposed: an item's own price is "for" the item's `participantIds`,
   or for everyone when the item has none. Items have no payer, so they do not appear under "מי שילם".
3. **"יום" grouping.** Proposed: day N counts from the trip's `startDate`, matching the mockup's "יום 1…".
   Costs dated before the trip go under one "לפני הטיול" group at the top; costs dated after it go under
   "אחרי הטיול" at the bottom. Item-sourced costs use the item's own start date.
4. **An item price in a currency that is not in the settings** (an attraction priced in a currency nobody
   configured). Proposed: it still appears in its group with its original amount, and it is left out of
   the home-currency total, which then shows a small note such as "לא כולל N סכומים במטבע ללא שער". Never
   guess a rate.
5. **Exact Hebrew copy** for anything the mockups do not show: the tile, the edit title, the "אני" no-match
   hint, the blocked-delete labels, the "לפני הטיול"/"אחרי הטיול" groups. Write it, and list it in your
   report so the Product Owner can review it.
