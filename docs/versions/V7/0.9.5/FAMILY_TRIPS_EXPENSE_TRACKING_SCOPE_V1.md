# FamilyTrips — Expense Tracking: Scope

Document revision: `V5`
Date: 2026-11-23
From: Product Owner's planning/QA-assistant (document-only)

## What this is

A full write-up of the Expense Tracking feature brainstormed and locked in across this Post-MVP review,
covering the entry data shape, the quick-add mechanism, multi-currency handling, the dashboard's merge
logic, and the per-item-type cost-field status investigated directly against source. Two HMI rounds are
separately approved/drafted and referenced below: the dashboard
(`claude/MOCKUP_EXPENSE_TRACKING_DASHBOARD_V1.html`/`.md`, **approved** 2026-10-16) and the quick-add entry
form plus the currency-settings page (`claude/MOCKUP_EXPENSE_ENTRY_AND_SETTINGS_V2.html`/`.md`, **draft**,
now including the item-link field — pending the Product Owner's review). This is a **scope document, not a
kickoff** — it captures everything decided so it isn't lost between sessions, and flags the pieces still
needing a decision before any of this reaches the Development Agent. It supersedes the Expense-tracking
entries in `POST_MVP_REVIEW_WORKING_NOTES.md`, which is a scratchpad, not the record of this feature going
forward.

**`V5` changes from `V4`:** four decisions by the Product Owner, 2026-11-23, made while refreshing the Phase 1
kickoff against the current repository (`0.9.1`–`0.9.4` had shipped since `V4`). Each answered a real gap
found in that check, not a question re-opened: (1) **the dashboard's entry point** — a new "עלות הטיול" tile
in Trip Center; (2) **the default payer** — matched by email to whoever adds the expense, replacing `V4`'s
"trip organizer," which nothing in the data can identify; (3) **editing and deleting a saved expense** —
tapping its dashboard row; (4) **who edits currency settings** — the Owner and Editors alike. See "Resolved
this round (`V5`)" below, and the sections each one touches, updated in place. The same check also added
three implementation notes that are not product decisions (how expenses and currency settings sync, the
participant-delete guard, and what happens when a linked item is deleted) — recorded under the data shape
below. Phase 1 is now Beta `0.9.5`; its kickoff is
`PROMPT_FOR_CLAUDE_CODE_0_9_5_EXPENSE_TRACKING_PHASE_1_KICKOFF_V1.md`, replacing the never-sent October draft.

**`V4` changes from `V3`:** three of the five open items are now resolved by the Product Owner — the
currency-deletion guard (blocked outright while in use, reusing an existing app pattern), the `מי שילם`
minimum (can't be empty, defaults to the trip organizer), and the Phase 1/Phase 2 split (accepted as
proposed). Only the two dashboard-row refinement questions remain open, both already flagged as non-
blocking. **This document is now complete enough for a Phase 1 kickoff prompt** — see "What's needed now."

**`V3` changes from `V2`:** the item-link mockup round flagged as still needed in `V2` is now done
(`MOCKUP_EXPENSE_ENTRY_AND_SETTINGS_V2`); adds an explicit "how double-entry is avoided" section answering
the Product Owner's direct follow-up question; restates every remaining open item as a numbered,
one-by-one list, each with enough context to be decided without re-reading the whole document.

**`V2` changes from `V1`:** closes the domain-enum, quick-add-form, and exchange-rate-settings gaps `V1`
left open; adds the freestanding-entry-to-item link (resolving a real design question the Product Owner
raised: "two ways to log an expense"); confirms Hotel/Flight/Insurance/Restaurant all get real cost fields
(Restaurant no longer just "presumed," explicitly confirmed, independent of its own shelved Smart Import
vertical).

## Purpose and goals

Cost visibility across a trip — not splitting or settling up between participants. The Product Owner wants
to see what a trip actually cost, broken down by domain (category), by participant, and by day/week,
including costs that never map to any existing item (a taxi during the day, a tip, a cash purchase) as well
as costs that already live on an item (a hotel's price, a flight's price). No settle-up/balance-owed UI is
in scope now; the data shape is deliberately chosen so that one could be added later without a schema
change (see `paidBy[]`/`covers[]` below), but nothing beyond cost visibility is being built in this pass.

## Non-goals

- Settling up / balances owed between participants.
- Per-expense historical exchange rates, or a live exchange-rate API.
- A separate bulk-entry screen distinct from the normal quick-add.
- Changing how Activity's or Transport's own price field works (Transport needs only a display fix — see
  below). Hotel/Flight/Insurance/Restaurant's own new price fields are real, separate, larger scope — see
  "Per-item cost fields" below — not bundled into the Phase 1 candidate.

## Freestanding expense entry — data shape

A new, standalone record:

- `amount` (number) and `currency` — an expense may be paid in the trip's destination currency or in
  USD/EUR, not only the trip's one primary currency, so currency is per-entry, not inherited from the trip.
  Currency options are drawn from whatever's configured on the new per-trip currency-settings page (below),
  which always includes the home currency.
- `domain` — see the resolved enum below. Auto-filled and locked when `linkedItemId` is set (next bullet);
  chosen by hand otherwise.
- `linkedItemId` (optional) — **new in `V2`.** An optional reference to an existing item of any type,
  resolving the "two ways to log an expense" question the Product Owner raised directly: see "Freestanding
  entries can now link to an item" below for the full reasoning. Reuses the same item-picker UI the app
  already has for linking a document to an item (`sourceLinkModal()`).
- `date` — the day the cost was incurred, for the day/week slice.
- `paidBy[]` — **one or more** participants (multi-select, not a single payer). **Resolved (`V4`): can never
  be empty** — every expense has at least one payer. **Default revised (`V5`):** the active participant whose
  email matches the signed-in person adding the expense ("אני"); when no participant's email matches, there
  is no default and the form asks for a payer before it can be saved. (`V4` said "the trip's organizer (the
  account owner)," but a payer is a participant and nothing links an account to a participant except the
  email field.)
  Not necessarily surfaced in the UI yet beyond being capturable — the Product Owner's own instruction was
  to prepare the option now ("the payment if done by one or more, and for everyone or less — not necessary
  to use it now") rather than build a single-select field that would need a breaking migration later.
- `covers[]` — **one or more** participants this expense is for (multi-select). Default: everyone on the
  trip. Same rationale as `paidBy[]`: cheap to include now, expensive to retrofit.
- A short free-text label (e.g. "שוק אוכל רחוב," "קפה בשדה התעופה") — needed for the dashboard's itemized
  per-entry rows. Pre-filled from the linked item's own title when `linkedItemId` is set, editable either
  way.

Both multi-select fields and the optional item link reuse interaction patterns the app already has
(`participantAssignmentField()`'s none/all/specific-plus-checkboxes, and `sourceLinkModal()`'s item picker)
— nothing here is a new interaction pattern, only a new record type and a new form.

## Entry mechanism

A **single quick-add**, reused for both in-the-moment logging (e.g. a taxi during the day) and end-of-day
or batch logging — confirmed explicitly: "it could be both... leave it simple." No separate bulk-import or
batch-entry screen.

**Launch point, resolved:** a new "הוצאה" tile on the existing global "+" menu (`intakeModal()`), appended
the same way Task was added in `0.7.1` — that precedent's own reasoning ("a genuinely different data shape
from every item type... folding it in would have offered nonsensical conversions") applies even more
directly to an expense, which isn't an item at all. Draft HMI:
`claude/MOCKUP_EXPENSE_ENTRY_AND_SETTINGS_V2.html` frames A–D (pending the Product Owner's review before
this is ready to call approved).

**Editing and deleting a saved expense, resolved (`V5`):** tapping a freestanding expense's row in an
expanded dashboard group opens the same form, filled in, with a delete action (the same pattern as editing
a task). Tapping an item-sourced row (an attraction's or transport's own price) opens that item's page
instead.

**Storage and sync (`V5`, implementation note, not a product decision):** expenses are a new synced per-trip
collection, like tasks or packing, so they sync between devices and users, including offline and on
reconnect. The existing database rules already allow it; no rules change. A participant named on an expense
counts as assigned, so they can be deactivated but not deleted — the same guard participants already have.
If a linked item is deleted, the expense stays, shown as unlinked with its own label.

## Freestanding entries can now link to an item (new in `V2`)

The Product Owner asked directly: once Hotel/Flight/Insurance each have their own cost field (see below),
isn't there now a confusing overlap with the freestanding expense card — two ways to get a cost into the
לינה domain, for instance? The resolution, confirmed with the Product Owner:

- **An item's own cost field stays the base/primary price**, captured when the item is created or edited —
  via Smart Import where that pipeline is active (Hotel/Flight/Insurance/Activity/Transport today;
  Restaurant once build, independent of its own shelved import vertical — manual entry works regardless) or
  by hand otherwise. This is unchanged from how Activity and Transport already work.
- **The freestanding card's new, optional `linkedItemId` is for anything added *after* that** — an added
  resort fee, a day-of upgrade, an incidental charge discovered later — attributed to a specific item
  without reopening that item's own edit form. This is universal: it works against *any* item, regardless
  of whether that item type already has its own cost field, so it ships in Phase 1 and isn't gated on any of
  the four per-item-type schema candidates below.
- When `linkedItemId` is set, `domain` auto-fills from the linked item's type (see the mapping below) and
  the picker UI is the app's own existing `sourceLinkModal()` item-picker, reused as-is.
- On the dashboard, an item's own base price and any entries linked to it show as **separate itemized
  rows under the same domain**, both carrying that item's name, rather than merging into one number — so
  "מלון קו סמוי ₪1,140" (the item's own price) and "מלון קו סמוי — דמי שדרוג ₪150" (a later, linked entry)
  both read clearly as related but distinct.

## Multi-currency and exchange rate handling

Confirmed direction (Option A of three considered): **one editable exchange rate per currency per trip**,
set once and adjustable by the Product Owner, no live exchange-rate API, and no per-expense historical
rate captured at entry time. The dashboard displays a home-currency (ILS) total computed from the current
rate(s), with the original-currency actuals shown underneath as a secondary line (e.g. `THB 94,200 · $120 ·
€45`) rather than converting everything invisibly — so the Product Owner always sees both what he actually
spent in-market and what that means at home.

**Settings location, confirmed:** a new "מטבעות ושערי חליפין" row in the existing Settings home list, under
the "הטיול הנוכחי" group alongside "משתתפים" and "שיתוף הטיול" — its own page, not folded into "פרטי הטיול
ויעדים." The home currency is listed but fixed (no rate, not deletable); every other currency gets one
editable `1 [CODE] = X ₪` rate and a delete action; an "+ הוספת מטבע" row adds a new one. Draft HMI:
`claude/MOCKUP_EXPENSE_ENTRY_AND_SETTINGS_V2.html` frame E. **Who can edit, resolved (`V5`):** everyone with
access to the trip — the Owner and Editors — the same as the participants page (unlike "שיתוף הטיול," which
is Owner-only). Editors log expenses too, so they may need to add a currency. The settings are stored per
trip and sync like the rest of the trip.

**Deletion guard, resolved (`V4`):** a currency still referenced by one or more expenses **cannot be
deleted at all** — no delete option is offered for it, full stop (no warn-and-reassign path). This reuses a
pattern the app already has: `participantRow()` already renders a disabled, greyed "bin-btn blocked" when a
participant has live assignments, with a tooltip explaining why. The currency row's delete button follows
the same shape once any expense references that currency — disabled, not hidden, with an equivalent
explanatory tooltip/label.

## Domain — resolved enum (new in `V2`)

**The app has no "domain" field today** — checked directly against source, not assumed. Grouping in the
codebase is by item *type* (`flight`/`hotel`/`car`/`activity`/`restaurant`/`insurance`, per `ITEM_TYPES` in
`src/ingestion.js`), which doesn't cover shopping (no cost field exists on shopping items at all) or a
general "other" bucket for things like tips or laundry. Resolution: a new, standalone `domain` enum, used
directly by freestanding entries (by hand, or auto-filled when `linkedItemId` is set) and derived
automatically from `item.type` for every item-sourced cost:

| Domain | Freestanding entries | Derived from item type |
|---|---|---|
| לינה | Yes | `hotel` |
| טיסות | Yes | `flight` |
| תחבורה | Yes | `car` |
| פעילויות | Yes | `activity` |
| ביטוח | Yes | `insurance` |
| אוכל | Yes | `restaurant` (once it has a cost field — Phase 2) |
| קניות | Yes (shopping items have no cost field today, and that's unchanged by this feature) | — |
| אחר | Yes (catch-all: tips, laundry, visa fees, ATM withdrawals, anything that doesn't fit above) | — |

Once Phase 2 ships in full, 6 of these 8 domains will have an item-type mapping; קניות and אחר stay
freestanding-only by design, not as a gap.

## Dashboard — approved HMI

**Entry point, resolved (`V5`):** a new "עלות הטיול" tile in Trip Center's row of tiles (next to משחקים
ופעילויות, ציוד, הכנות and קניות), showing the trip's running home-currency total where the other tiles show
a count. The approved mockup never said how the dashboard is reached; this closes that gap.

Fully designed and approved by the Product Owner, 2026-10-16, after three rounds of iteration:
`claude/MOCKUP_EXPENSE_TRACKING_DASHBOARD_V1.html`/`.md`. Summary (full detail in that document):

- A hero total card: home-currency total, original-currency actuals underneath.
- A **תחום/משתתף/יום** chip switcher selecting which grouping a single list below shows — domain,
  participant, or day/week are peers, not a primary axis with the others demoted.
- One reusable list component for every grouping: a folded row per group with a proportional cost-weighted
  fill, expanding in place on tap to show each individual item or freestanding entry inside that group on
  its own row with its own cost — not a single aggregate line per group.
- The same expanded-row shape is used whether the entries behind a group are item-sourced, freestanding and
  unlinked, or freestanding-but-linked-to-an-item (new in `V2`) — the dashboard does not need to distinguish
  the three structurally, only show each on its own row.
- Resolved: expanding a participant shows a **flat list** of that participant's own entries across every
  domain, each tagged with its domain, rather than a second level of domain sub-grouping.

## Per-item cost fields — status and plan, confirmed in full (`V2`)

Investigated directly against source, not assumed, then confirmed item type by item type with the Product
Owner:

| Item type | Cost field status | What's needed |
|---|---|---|
| Activity / Attraction | **Already fully there.** `amount`/`currency` in the extraction schema since `0.6.6`; the one past rendering bug (`V6-F57`) was found, fixed, and verified in `0.6.6.1`. | Nothing. Already flows into the dashboard merge as-is. |
| Transport (rail/ferry/car/transfer) | **Captured, never rendered — confirmed, same bug class as `V6-F57`.** `src/transport-import-adapter.js`'s own comment lists `amount, currency` among the fields Smart Import already captures, but `additionalDetailsBlock(item)` in `src/v5-app.js` is hard-gated `if(item.type!=='activity')return ''`, and no `transportSummaryBlock`-equivalent exists at all. | A display fix only — render Transport's already-captured `amount`/`currency`, the same shape as Activity's existing summary row. No new schema, no new Smart Import work. Small, independent candidate. |
| Hotel | **Genuinely missing, confirmed in source.** No amount/currency field anywhere in the base or `details` schema. | **Confirmed wanted.** Real new schema + Smart Import extraction + manual-entry UI. |
| Flight | **Genuinely missing, confirmed in source.** `flightSummaryBlock()` (lines 1235–1245) has no price/amount/currency row at all. | **Confirmed wanted.** Same as Hotel. |
| Insurance | **Genuinely missing, confirmed in source.** The Insurance summary-block's own comment confirms no such field. | **Confirmed wanted.** Same as Hotel/Flight. |
| Restaurant | **Genuinely missing, confirmed in source. Resolved `V2`: confirmed wanted, same treatment as the other three** — independent of Restaurant's own Smart Import vertical being separately shelved; manual entry of the field works regardless, extraction can follow later if/when that vertical un-shelves. | **Confirmed wanted.** Same as Hotel/Flight/Insurance. |

This means the dashboard can go live with **full correctness for freestanding entries (linked or not) and
Activity today**, and for **Transport as soon as its small display fix ships**. Hotel, Flight, Insurance,
and Restaurant costs reach the dashboard through a freestanding entry (optionally linked once the item
exists) until each gets its own new schema, at which point their own base price flows in automatically, the
same way Activity's already does.

## Recommended phasing (this assistant's own suggestion, not yet confirmed by the Product Owner)

**Phase 1 — ship now:** freestanding expense entries (data shape + quick-add mechanism + the optional
`linkedItemId` field, which needs no new item-schema work since it's just a reference), the per-trip
currency-settings page, and the dashboard itself, merging freestanding entries with Activity's existing
cost field. Transport's display fix can ship in this phase or as its own tiny preceding candidate — either
way, it's small enough not to block the rest.

**Phase 2 — separate, larger candidates, one per item type:** Hotel, Flight, Insurance, and Restaurant
(all four now confirmed wanted) each get their own new cost-field schema, Smart Import extraction (where
that pipeline is active), and manual-entry UI. These are independent of each other and of Phase 1 — the
dashboard already knows how to merge in a new item-sourced cost source once one exists, since that's
exactly how Activity and Transport already work, and linking a freestanding entry to any of these items
already works from Phase 1 onward regardless of whether its own schema has landed yet.

**Accepted by the Product Owner, `V4`** — this phasing is now the plan, not just a suggestion.

## How double-entry is avoided

Not a software guard — a workflow rule, stated explicitly so it isn't left implicit: **an item's own cost
field is the only place its base price is ever entered.** When Hotel/Flight/Insurance/Restaurant each get
their own field (Phase 2), that field is filled once, when the item is created or edited (by Smart Import or
by hand) — never also re-entered as a freestanding expense. The freestanding card's `linkedItemId` is only
for amounts *beyond* that base price (an upgrade, a resort fee) — something genuinely new, not a restatement
of what the item already carries. Nothing currently detects or blocks a Product Owner who enters the same
cost twice by mistake (once on the item, once as a linked freestanding entry); this is left as a judgment
call, not flagged as a gap requiring a build decision, consistent with this app's existing light-touch
validation elsewhere. If a safeguard is wanted later (e.g. warning when a linked entry's amount looks like
it duplicates the item's own price), that would be new, unscoped work — not assumed here.

## Resolved this round (`V4`)

3. **Currency-deletion guard — resolved: blocked outright.** See "Multi-currency and exchange rate
   handling" above — no delete option while any expense references that currency, reusing the app's
   existing blocked-bin-button pattern from `participantRow()`.
4. **Minimum participants for `מי שילם` — resolved: can never be empty.** Every expense has at least one
   payer; default is the trip's organizer (the account owner). See the data-shape section above.
5. **The phasing split — accepted as proposed.** Phase 1/Phase 2 as laid out above is now the plan.

## Resolved this round (`V5`, 2026-11-23)

6. **Dashboard entry point — a Trip Center tile**, "עלות הטיול," showing the running total.
7. **Default payer — matched by email** to the person adding the expense; no match means no default, and a
   payer must be picked before saving.
8. **Editing and deleting — tap the row** in the expanded dashboard to open the filled-in form with a delete
   action; item-sourced rows open the item page.
9. **Currency settings — editable by the Owner and Editors**, like the participants page.

## Still open — one by one

1. **Dashboard row sub-line contents at real data volume.** The approved dashboard mockup shows a sub-line
   like "3 לילות · שולם ע״י אייל · לכולם" under an expanded hotel row. With only 2–4 entries per group (as
   mocked), that reads fine; not yet decided whether it should shorten once a domain or participant holds
   many entries (e.g. dropping "לכולם" when it's the default). Not blocking — a refinement to settle once
   real volume is seen, not before building.
2. **Sort order and overflow within an expanded group.** Also not yet decided: whether itemized rows inside
   an expanded domain/participant sort chronologically, by amount, or by creation order; and what happens
   once a group holds far more entries than the 2–4 shown in the mockups (e.g. a domain with 15+ small cash
   purchases) — scroll, a "+N more," or something else. Not blocking.

Both remaining items were already flagged as non-blocking refinements, not kickoff blockers — they can be
settled once the feature is in real use. Everything else — the entry data shape, the quick-add form
(including the item-link field, mocked in `MOCKUP_EXPENSE_ENTRY_AND_SETTINGS_V2`), the currency-settings
page (including its now-resolved deletion guard), the domain enum, the per-item-type cost-field plan, and
the phasing — is locked in.

## What's needed now

**Updated (`V5`):** Phase 1 is Beta `0.9.5`, set by the Product Owner to kick off before `0.9.6`. Its kickoff,
`PROMPT_FOR_CLAUDE_CODE_0_9_5_EXPENSE_TRACKING_PHASE_1_KICKOFF_V1.md` (2026-11-23), replaces the October
draft (`PROMPT_FOR_CLAUDE_CODE_EXPENSE_TRACKING_PHASE_1_KICKOFF_V1.md`, never sent). It carries the four
`V5` decisions and leaves the two non-blocking items above, plus a few smaller build-time points, to the
Development Agent as proposed defaults to report on. Nothing further is needed from the Product Owner before
it is sent. Hotel/Flight/Insurance/Restaurant stay split into their own later Phase 2 candidates.
