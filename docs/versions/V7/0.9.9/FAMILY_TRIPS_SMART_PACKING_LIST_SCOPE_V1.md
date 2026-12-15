# FamilyTrips — Smart Packing List: Scope

Document revision: `V6`
Date: 2026-12-13

**Kickoff written 2026-12-15:** `PROMPT_FOR_CLAUDE_CODE_0_9_9_SMART_PACKING_LIST_KICKOFF_V1.md`, re-checked against the
code at `9fdd2ad`. Where this document and the kickoff differ (the server file layout, the quota on a failed call),
the kickoff wins.
From: Product Owner's planning/QA-assistant (document-only)

**`V6` changes from `V5`:** **Renumbered from `0.9.8` to `0.9.9`** (Product Owner, 2026-12-13): a new game,
המתחזה, takes `0.9.8` right after `0.9.7` (`FAMILY_TRIPS_IMPOSTER_GAME_SCOPE_V1.md`). Wherever this document says
`0.9.6` or `0.9.8` for the Smart Packing List, read `0.9.9`. Nothing else changes; still ready for a kickoff.

**`V5` changes from `V4`:** **Renumbered from `0.9.6` to `0.9.8`** (Product Owner, 2026-12-05). The two remaining
built-in games are upgraded first: `0.9.6` is now smart 21 שאלות (`FAMILY_TRIPS_SMART_20_QUESTIONS_SCOPE_V1.md`) and
`0.9.7` is סיפור בהמשכים (`FAMILY_TRIPS_STORY_GAME_SCOPE_V1.md`). Nothing else in this document changes; where it
says `0.9.6` for the Smart Packing List, read `0.9.8`. Still ready for a kickoff.

**`V4` changes from `V3`:** A design-canvas round (`0.9.6 — הצעות לסוגיות הפתוחות`) proposing a concrete
resolution for every item on `V3`'s own "Still open" list, built instead of a further `AskUserQuestion`
round since every remaining fork was something to show and recommend, not something to ask cold. **The
Product Owner accepted all of it as given, 2026-11-23.** See the rewritten "Still open" list, below, for
each item now marked resolved, and the body sections each resolution touches, updated in place rather than
left as caveats. The two items that were never decisions to make are unchanged: item 8 (the mockup round)
was already closed before this round started; item 9 (the missing participant age field) stays a known
limitation, not a design choice. **This closes every open fork this document raised** — see "What's needed
now," updated accordingly.

**`V3` changes from `V2`:** A second round of direct Product Owner feedback on the design canvas, this time
on `V2`'s own revision — the canvas showed all four participants' per-participant swimsuit items stacked
together in one visible list, which isn't how the family would actually see them. **Confirmed directly
against source (`visiblePackingItems()`, `src/v5-app.js`): Packing already has a participant carousel that
filters what's shown** — the shared view shows only items with no `participantIds`; a specific
participant's own view shows shared items plus only that participant's own. **This is good news for the
`V2` design, not a change to it**: because `scope:'each'` already fans out into separate items, each with a
single-element `participantIds` (per `V2`), those items are *already* in exactly the shape the existing
carousel filter expects — nothing new needs to be built for a per-participant suggestion to show up
correctly only under its own participant's view. The canvas itself was simply incomplete: it showed a
static stacked list instead of demonstrating the real carousel behavior. **Fixed in the canvas itself**: the
Packing artboard's participant pills are now genuinely interactive (real component state, not static
markup) — selecting "משותף" shows only shared items, selecting a participant shows shared items plus that
participant's own, exactly matching `visiblePackingItems()`'s own rule. **Also recorded here:** two open
points from the last `AskUserQuestion` round went unanswered and were carried forward as assumptions rather
than blocking — see the updated "Still open" list, items 4 and 7, both now marked assumed-not-confirmed.

**`V2` changes from `V1`:** One round of direct Product Owner feedback on `V1`'s own design canvas, resolving
a real correctness gap before any mockup review even happened — the same kind of early-catch this document's
own precedent (the Games Interactive scope doc's `V22`) established. **A personal item (the canvas's own
example: a swimsuit) needs its own independent, per-participant item — not one item shared across several
`participantIds`.** Confirmed directly against source why this matters: a packing item has a single `done`
flag, so tagging one item with several participants' ids would mean ticking it off marks it packed for every
one of them at once — not what's wanted for something each person packs for themselves. See the rewritten
"Review screen" section below, which replaces `V1`'s single `suggestedParticipantId` field with three
suggestion scopes (shared / one / each), and the new "Per-participant suggestions" subsection for the actual
fan-out mechanism. **Also fixed in this revision, self-caught, not reported by the user:** `V1`'s own first
draft was written with literal backslash-escaped quote marks (`\"`) throughout — 34 of them — instead of
plain quotation marks, which would have rendered broken in places. Corrected across the whole document.

**`V1`:** First scoping pass for `0.9.6`, the last of the six candidates the Beta 0.9 sequence was expanded
to (`MVP_DELIVERY_PLAN_CURRENT_STATE.md`, `V174`). Unlike `0.9.4`/`0.9.5`, this one had never gone through a
planning round at all — logged back on 2026-10-19 as a one-line idea ("a Smart Packing List, generated from
a trip's destination/participants/dates via an explicit on-demand trigger button") and left fully unscoped
since. This document is that first pass: a round of direct `AskUserQuestion` to the Product Owner resolved
the four decisions that most shape the data model and UI, followed by this assistant's own first full draft
of everything those decisions imply. **Not yet matched against a mockup or ready for a kickoff prompt** —
see "What's needed now" at the end.

## What this is

An AI-assisted suggestion layer on top of the existing, purely-manual Packing feature — not a redesign of
Packing itself. Packing today (confirmed directly against source, `src/v5-app.js`) is a flat list of
categories, each holding items with a name, a `done` checkbox, and an optional participant assignment; one
default category ("מסמכים וכסף") is seeded with three items on trip creation. Nothing about that changes.
What's new: an on-demand button that calls an AI model for a batch of candidate items tailored to this
specific trip, shown on their own review screen for the family to accept, edit, or reject — nothing is ever
written into the real packing list without that explicit approval step.

**Why this needs its own document rather than folding into the Games Interactive scope:** it isn't a game,
and it reuses that document's own generation infrastructure (`netlify/functions/game-content.mjs`, the
shared daily quota) as a sibling consumer, the same relationship Expense Tracking has to its own separate
scope document despite also living in the same app and the same `0.9.x` sequence.

## Investigated directly against source (before drafting anything)

- **Packing's real data shape**, confirmed in `src/v5-app.js`: `state.packing` is `[{id, name, owner,
  items:[{id, name, done, suggested, owner, participantIds}]}]`. A `suggested:true` flag already exists on
  items — but today it's dead weight, set only on the three default-seeded items and never read anywhere to
  render differently. This document reuses that existing flag rather than inventing a new one.
- **The generation mechanism Trivia/Pantomime already validated lives in its own file, not
  `smart-import.mjs`** — `netlify/functions/game-content.mjs`, a deliberate sibling (its own comment: that
  map is "built around reading a document... none of which applies to 'write questions'"). It shares the
  same `_shared/` auth, the same daily quota pool (`consumeDailyQuota`, default 10 calls/day/user), and the
  same audit log. A new `generate_packing` kind added to its `KINDS` map is the natural fit, not a new
  integration.
- **`tripContextForGames(trip, items)`** (`src/game-content-client.js`) already builds exactly
  `{destinations, items:[{title, location}]}`, filtered to `hotel`/`activity` types — the same
  privacy-trimmed shape this document's input needs. Reusable as-is, no new helper required for that part.
- **Participants have no age field.** Confirmed in `operational-data.js`: name, role/family relationship,
  phone, email, notes, avatar, active/inactive — that's the complete set. "Role" is free text, so a family
  that writes "תינוק" or "בת 4" there gives the model something to go on, but there's no structured signal
  to rely on. A real limitation, not glossed over — see "Non-goals" and "Still open."
- **Packing items carry real state that Trivia questions and Pantomime phrases don't**: `done`, a literal
  record of what's physically in a suitcase already. This is the one way this feature cannot simply copy
  the "full rebuild on tap" precedent those two games established — see "Rebuild behavior," resolved below.

## Purpose and goals

Help a family start their packing list with destination-, trip-length-, and itinerary-aware suggestions,
without ever taking away their control over what actually lands in the list or risking anything they've
already packed. The suggestion layer is assistive, not autonomous — every item a family sees already packed
or already typed in themselves stays exactly as it is, no matter how many times they tap the button again.

## Resolved directly — four `AskUserQuestion` decisions, 2026-11-21

**(1) Generation input: destination + dates + participants + trip items.** The richest of the three options
offered, matching Trivia's own precedent rather than Pantomime's narrower destination-only input. Concretely:
`state.trip.destinationCountries`, `startDate`/`endDate` (to compute trip length), the active participants'
names/roles (free text, not a structured field — see the age-field limitation above), and the same
`title`+`location`-only hotel/activity list `tripContextForGames` already produces (so a booked hike can
surface boots, a booked beach day can surface a swimsuit, the same spirit as Trivia referencing an actual
hotel by name). **Never sent:** confirmation numbers, phone numbers, prices, or anything else not already
excluded from that existing trimmed shape.

**(2) Entry pattern: a review-and-approve screen, not straight-into-the-list.** Mirrors Smart Import's own
document-extraction review flow in spirit (propose, then approve), not Trivia/Pantomime's build-and-play
pattern. A generation call returns a batch of candidate suggestions on their own screen; each one is
individually approved (added to the real list, editable first), edited then approved, or rejected before
anything touches `state.packing`. Approving in bulk ("אישור הכול") is confirmed — see "Still open," item 4
— including the one refinement added this round: the button shows a live count of what it's about to add
(e.g. "אישור הכול (3)"), not a bare label.

**(3) Rebuild behavior: additive only, never destructive.** Tapping the suggestion button again only ever
adds a fresh batch of candidates to review — it never discards, re-shuffles, or in any way touches an item
already in the list, packed or not. This is a deliberate, confirmed departure from Trivia/Pantomime's own
"full rebuild discards the previous deck" precedent, made necessary by `done` being real, meaningful user
state here in a way neither game's own content ever was.

**(4) Suggestion marking: yes to both — a visual marker, and dismissal is remembered.** An approved
suggestion keeps the existing `suggested:true` flag, now actually rendered as a small, subtle marker on its
row: a thin **outline** sparkle (not the filled version this document's own mockup used first), ~10px,
deliberately smaller and lighter-weight than the participant-assignment chip on the same row so the two are
never confused even packed tightly together — confirmed this round, see "Still open," item 2. A rejected
suggestion is recorded so it does not resurface on a future generation call — see "Avoiding duplicate and
rejected suggestions," below, for the actual mechanism.

## Trigger (proposed, following established precedent — not asked specifically)

A new button on the Packing page itself, near the existing "+ קטגוריה" action — label
**"✨ הצעות ציוד"** (copy approved this round — see "Still open," item 1). Gated exactly like Trivia/Pantomime's own build buttons,
reusing `gameBuildGate` as-is: disabled with an explanatory hint until `state.trip.destinationCountries`
has at least one entry, enabled once it does. **Not additionally gated on anything already being in the
packing list** — unlike Trivia/Pantomime's "nothing to play until a deck exists" shape, this works
whether the list is empty, partially packed, or fully packed already, since it's purely additive.

## Review screen — what a suggestion looks like and what happens to it

Each candidate suggestion, as returned by the model: `{text, category, scope, suggestedParticipantIds?,
reason?}`. `scope` **replaces `V1`'s own single `suggestedParticipantId` field** — see "Per-participant
suggestions," immediately below, for why.
- **`text`** — the proposed item name. **Quantity hints, when the model has something useful to say (e.g.
  "7 ימים" implying seven changes of underwear), are folded directly into this same text field** (e.g.
  "תחתונים (7)") rather than a new structured quantity field — confirmed this round, not just a proposed
  default, keeps the packing item's own shape completely unchanged; see "Still open," item 3.
- **`category`** — the model's own proposed category name. On approval: if it matches an existing category
  (name compared case/whitespace-normalized), the item joins that category; if it doesn't match anything
  already in the list, approving it creates a new category with that name — the same lazy-creation spirit
  Bingo's own per-participant boards already use elsewhere in this app. No separate "AI suggestions"
  bucket is proposed — the visual marker from decision (4) above already does the job of distinguishing
  origin, so category structure stays exactly what a family would build by hand.
- **`reason`** — an optional short one-line "why," if the model gives one (e.g. "יש לכם פעילות צלילה ביום
  3") — shown as a muted caption under the suggestion text, the same spirit as Smart Import's own
  confidence/source captions elsewhere, not a confirmed requirement (see "Still open").
- **Approving** writes the new packing item(s) (`suggested:true`, `done:false`, the resolved participant
  assignment per "Per-participant suggestions" below) into the matching or newly-created category.
  **Rejecting** removes the suggestion from this review batch and records it so it isn't regenerated later
  (next section) — it does **not** need its own confirm() dialog, unlike a real delete elsewhere in this
  app, since nothing has been created yet to lose.

### Per-participant suggestions (new, `V2`) — one review row, fans out on approval

**Resolved directly, after a round of Product Owner feedback on `V1`'s own design canvas:** a personal item
— the canvas's own worked example was a swimsuit — needs its own independent item per participant, not one
item tagged with several `participantIds`. Confirmed why this matters by checking source rather than
assuming: a packing item has exactly one `done` flag, so a single item shared across several participant ids
would mean any one of them ticking it off marks it packed for everyone at once — exactly wrong for something
each person packs for themselves. This is **new behavior specific to AI-generated suggestions** — it does
not change the existing manual add-item flow, which keeps its own existing multi-`participantIds`-on-one-item
pattern (e.g. tagging a single shared family document as relevant to two parents, where one shared `done`
state is actually fine) exactly as it is today.

Every suggestion now carries a **`scope`**, one of three values, each rendered differently on the review row:
- **`shared`** — no participant control shown at all; approving creates one item with `participantIds:[]`,
  visible/checkable by anyone, same as a manually-added shared item today.
- **`one`** — a single-select participant dropdown, pre-filled when the model has a specific reason to
  suggest one person (e.g. a participant's own free-text role reads as a child's); editable, including
  clearing it back to shared, before approving. Approving creates exactly one item with that one
  participant's id.
- **`each`** — a multi-select of participant checkboxes, **pre-checked for every active participant**
  (reusing the existing packing-item-modal's own `participantCheckboxes()` component, just defaulted to
  all-checked instead of empty), editable before approving — a family can uncheck someone who doesn't need
  their own copy of this particular item. **Approving fans out into one separate packing item per checked
  participant** — same `text` and `category`, each with its own single-element `participantIds`, each
  independently `done`-able from the moment it's created. This is the one review action in this document
  that can write more than one item from a single approval tap.

**Confirmed default, not just proposed:** the model itself decides which scope to propose per
suggestion (a swimsuit or toothbrush reads as `each`; a passport folder or a shared power adapter reads as
`shared`; something tied to one specific person's own stated role reads as `one`) — the system prompt is
given guidance and examples for each case, the same style of guidance already used elsewhere in this app's
generation prompts, rather than the family having to pick a scope manually for every suggestion. **No
separate review step for the model's own scope choice** — see "Still open," item 10.

## Avoiding duplicate and rejected suggestions (new, this document's own section — same spirit as Trivia's
"Avoiding repeats across rebuilds," adapted for a feature with a pre-existing, growing list)

This feature has a real risk neither Trivia nor Pantomime had to solve: **the list it's suggesting into
usually already has things in it** — a family's own typed items, and anything from a prior approved batch.
Suggesting "דרכונים" again when it's already sitting in "מסמכים וכסף" would read as broken, not helpful.

- **Every current packing item's own `name`, across every category, is sent to the model as context on
  every generation call** — not just history, the actual live list — with an explicit instruction not to
  propose anything that substantially duplicates one of them.
- **A separate, capped history of explicitly rejected suggestions** — proposed field `state.
  rejectedPackingSuggestions: [{text, category, rejectedAt}]`, capped at the **60 most recent**, same cap
  Trivia/Pantomime already use for their own exclusion lists — is also sent back as an exclusion list on
  every call. **Scoped to rejections made on the review screen only** — an item a family approved and later
  deleted from the live list is not added to this list and could be suggested again; a nuance flagged, not
  asked for specifically (see "Still open").
- **A server-side normalized-text safety net**, the same pattern already established for Trivia/Pantomime's
  own duplicate check (trim/lowercase/strip punctuation before comparing), run against both the live item
  names and the rejected history — anything that still matches after generation is dropped from the batch
  shown to the family, with the same "ship whatever's left" honest-limit fallback already accepted
  elsewhere in this app rather than a second bounded retry loop (a smaller non-blocking convenience here, not
  the deck-completeness-critical case Trivia's own retry exists for).
- **Honest limit, stated plainly, same spirit as everywhere else in this app:** this meaningfully reduces
  duplicate/rejected suggestions resurfacing, it does not guarantee it away completely — the same "prompting
  reduces, doesn't promise" framing already applied to Trivia/Pantomime's own repeat-avoidance and to
  `מזכיר לי`'s real-song requirement.

## Quota and generation mechanics (resolved by existing precedent, not re-asked)

- **One tap of "הצעות ציוד" = one of the trip's existing shared 10 daily Smart Import/game-content calls**
  — no new quota concept, exactly the same shared-pool note already given for Trivia/Pantomime/`מזכיר לי`.
- **Mechanism: a new `generate_packing` entry in `game-content.mjs`'s existing `KINDS` map**, same
  structured JSON-schema-output pattern, same model/auth/audit plumbing. Returns `{suggestions:[{text,
  category, scope:'shared'|'one'|'each', suggestedParticipantIds?, reason?}]}` — `suggestedParticipantIds`
  is a single-id array for `scope:'one'`, omitted/ignored for `scope:'shared'`, and omitted for
  `scope:'each'` (the review screen itself defaults that one to every active participant, per
  "Per-participant suggestions," above — the model doesn't need to enumerate ids it can't know will still
  be active by the time the family reviews the batch).
- **Target suggestion count per call: 12, confirmed** — a single number, reconciling this document's own
  earlier inconsistency (this section's own draft said "10–15"; "Data shape," below, separately said
  "8–20"); see "Still open," item 6.
- **Weather/season awareness is the model's own general knowledge, not a live weather API** — the same kind
  of honest limit already accepted for `מזכיר לי`'s song requirement: a trip to Thailand in December gets
  cooler-evening-aware suggestions because the model knows Thailand's general climate, not because the app
  calls any forecast service. No new external integration is proposed here.

## Non-goals

- Automatic item creation without the family's own review — nothing here is actually autonomous, despite
  the feature's own name; every item still passes through an explicit approval step.
- A live weather/forecast API — see above; general model knowledge only, stated as an honest limit, not a
  gap to silently paper over.
- A structured participant age field — participants have no age data today (confirmed in source); this
  document does not propose adding one. Suggestion quality for children/infants is therefore bounded by
  whatever free-text role a family happens to have written, not a guarantee. Whether a real age field is
  ever worth adding is a separate, future product question, not decided here.
- A separate bulk pre-trip "packing template" library, or saving a generated batch for reuse on a future
  trip — not proposed; each trip's own suggestions are generated fresh from that trip's own context.
- Any change to the existing manual packing flow itself (categories, items, participant assignment, the
  default seeded list) — all unchanged; this is purely an additive suggestion layer on top.

## Data shape

- `game-content.mjs`'s `KINDS` map gains `generate_packing:{schemaName:'familytrips_packing',
  schema:packingSchema, systemPrompt:packingSystemPrompt, instruction:packingInstruction,
  listKey:'suggestions', needsDestination:true, context:buildPackingContext, size:[12,12]}` (confirmed, see
  "Still open," item 6 — the "8–20" this section originally gave was the inconsistency that item corrected,
  not a separate decision) — `buildPackingContext` extends `tripContextForGames`'s existing
  shape with trip length (derived from `startDate`/`endDate`) and active participants' `name`/`role`, plus
  the live packing item names and the rejected-suggestion history described above.
- `state.rejectedPackingSuggestions` — new top-level state field, `[{text, category, rejectedAt}]`, capped
  at 60, synced like every other per-trip state field. No migration concern: simply absent/empty on every
  existing trip, defaults to `[]` the same way `EMPTY`'s other array fields already do.
- No change to `state.packing`'s own existing item shape — `suggested` already exists; this document just
  makes it meaningful (rendered, not dead weight) and gives it a real write path beyond the three
  default-seeded items. **`scope:'each'` writes several items from one approval, each a completely normal
  packing item with its own single-participant `participantIds`** — no new field on the item itself, the
  fan-out happens once, at approval time, in the review screen's own logic, not as an ongoing linked-items
  concept to maintain afterward.
- **The pending review batch itself is confirmed transient, not synced/persisted** — if the family
  navigates away mid-review before approving or rejecting everything, the unreviewed remainder is simply
  gone, not resumed later. Simpler, no new synced field. **One lightweight mitigation, confirmed this
  round — not full persistence:** navigating away mid-review shows a brief inline notice that the
  unreviewed remainder was not saved, so nothing silently vanishes without a word. See "Still open," item 7.

## Still open — one by one

1. **RESOLVED (`V4`):** Exact Hebrew copy approved as final for `v1`, unchanged from this document's own
   draft — the trigger button's label, the review screen's own title/empty-state/failure-state text, the
   bulk-approve button — confirmed via the `0.9.6 — הצעות לסוגיות הפתוחות` design canvas, 2026-11-23.
2. **RESOLVED (`V4`):** Icon/visual treatment for the `suggested` marker — a thin **outline** sparkle (not
   filled), ~10px, deliberately subtle: a bare icon with no background, visually distinct in shape from the
   existing participant-assignment chip (a filled pill) on the same row.
3. **RESOLVED (`V4`):** Quantity hints stay folded into the item's own text field (e.g. "תחתונים (7)"), not
   a first-class quantity field — confirmed, not just this document's own proposed default. Reasoning: no
   packing item, manual or AI-suggested, has a quantity field today; giving one only to AI-origin items
   would make them structurally different from everything else in the same list. A real, app-wide quantity
   field remains a possible future enhancement, out of scope here.
4. **RESOLVED (`V4`):** Bulk "אישור הכול" stays on the review screen, confirmed — with one refinement: the
   button shows a live count of what it's about to add (e.g. "אישור הכול (3)"), reading as a one-glance
   summary rather than a blind bulk action, still without needing its own confirm() dialog.
5. **RESOLVED (`V4`):** Rejection-memory does **not** extend to an item that was approved and later deleted
   from the live list — confirmed as originally documented, unchanged. Reasoning: deleting a packed/no-
   longer-relevant item from the live list is a different signal than rejecting a suggestion that was never
   created; treating a deletion as "never suggest again" risks incorrectly suppressing a good suggestion on
   a future trip.
6. **RESOLVED (`V4`):** Target suggestion count per call fixed at **12** — a single number, replacing this
   document's own two inconsistent ranges ("10–15" in "Quota and generation mechanics," "8–20" in "Data
   shape"), both now corrected to match.
7. **RESOLVED (`V4`):** The pending review batch stays transient (not resumable across a reload), confirmed,
   no new synced field. One lightweight mitigation added, not full persistence: navigating away mid-review
   shows a brief inline notice that the unreviewed remainder was not saved.
8. **RESOLVED:** The mockup has been built, reviewed, and delivered (`MOCKUP_SMART_PACKING_LIST_V1.html`/
   `.md`), including two frames added after an explicit gap was flagged — the model returning nothing new to
   suggest, and the generation call failing outright.
9. **No participant age field exists** (see "Non-goals") — still not a gap this document proposes closing,
   and still not a decision item; left here only for the Product Owner's own ongoing awareness.
10. **RESOLVED (`V2`): per-participant suggestions fan out into one item per checked participant on
    approval**, rather than one item shared across several `participantIds` — see "Per-participant
    suggestions," above. **RESOLVED (`V4`):** the model's own `scope` choice (`shared`/`one`/`each`) does
    not get its own separate review step — the review row's own existing edit controls (switching `each` to
    `one`, unchecking a participant) are treated as sufficient, the same way no one separately reviews the
    model's category choice either.

## What's needed now

Every fork this document raised is now resolved: the four consequential decisions from the original
`AskUserQuestion` round, the per-participant correctness fix (`V2`), the carousel-filter confirmation
(`V3`), the mockup round (`MOCKUP_SMART_PACKING_LIST_V1.html`/`.md`, including its two added empty/failure
frames), and every item on the "Still open" list (`V4`). **This document is ready for a kickoff prompt** —
the same bar every other generation-backed feature in this app (Trivia, Pantomime, `מזכיר לי`, `ניחוש
הרגעים`) cleared before its own kickoff was written. Drafting that prompt is the natural next step, not
started without the Product Owner's own go-ahead.
