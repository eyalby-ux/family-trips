# Kickoff — Beta 0.9.9: Smart Packing List ("הצעות ציוד")

This is an authorized kickoff, to start **now**: `0.9.8` is on Production as `0.9.8-4d8efe13` (2026-12-15) and `qa`
is free.

The Smart Packing List was scoped and designed with the Product Owner on 2026-11-21–23. Every open item was resolved
then. It was first numbered `0.9.6`, then `0.9.8`, and is now **`0.9.9`**, the last version of Beta 0.9. The scope is
older than the last six releases, so planning re-checked it against today's code (section 0). Where the scope and
this kickoff differ, **this kickoff wins**.

**Attached (from the planning project):**
- `FAMILY_TRIPS_SMART_PACKING_LIST_SCOPE_V1.md` (`V6`): the four decisions, the review screen, the per-participant
  fan-out, duplicates and rejections, the data shape, and the resolved "Still open" list.
- `MOCKUP_SMART_PACKING_LIST_V1.html` and `.md`: eight frames, A–H. The mockup uses an emoji "✨" as a placeholder.
  **The real marker is a thin outline sparkle, about 10 px** (scope, "Still open" item 2), drawn as an inline SVG in
  the app's icon style, never an emoji.
- `MVP_DELIVERY_PLAN_CURRENT_STATE.md` (`V225`).

## 0. Before starting

- Copy this kickoff and its attachments into `docs/versions/V7/0.9.9/` and commit them, documentation only, before
  any code. Put the plan at `docs/roadmap/MVP_DELIVERY_PLAN_CURRENT_STATE.md`.
- Re-checked by planning against the repository at `9fdd2ad` (read only):
  - **Packing** (`src/v5-app.js`):
    - `state.packing` is `[{id, name, owner, items:[{id, name, done, suggested, owner, participantIds}]}]`.
    - `defaultPacking()` seeds "מסמכים וכסף" with three items marked `suggested:true`. The flag is still never shown.
    - `packingView()` draws the page, with "קטגוריה" (`data-action="add-list"`), the participant carousel, and
      the `pack-*` actions.
    - `visiblePackingItems()` filters by `state.packingParticipantView`: "shared" shows items with no
      participants; a participant's view adds their own items.
    - `participantCheckboxes()` is the existing multi-select.
  - **Gate:** `gameBuildGate(trip, what)` (`src/games.js`) disables a build button with a hint when the trip has no
    destination.
  - **Server:** since `0.9.7`, each new generator has its own file under `netlify/functions/_shared/`
    (`story-words.mjs`, `imposter-pairs.mjs`), routed by `operation` in `game-content.mjs`. Follow that pattern
    with `_shared/packing-suggestions.mjs` and `generate_packing`, rather than the old `KINDS` entry the scope
    describes. `tripContextForGames()` (`src/game-content-client.js`) is unchanged: destinations and hotel and
    activity titles and locations only.
  - **The shared 10 a day** (`consumeDailyQuota(user)`, per account) is spent **before** the model is called
    (`game-content.mjs` line 38 and the new generators). **Mockup frame H tells the family that a failed attempt did
    not spend the daily quota.** That copy is approved, so make it true: count a call only after the model
    answered, or give the call back when it fails. Say which in your report. An answer with nothing new (frame G)
    is a real answer and counts.
  - Participants still have no age field: name, role (free text), contact details, notes, avatar, active. The scope
    states this as a known limit.
- Production runs `0.9.8-4d8efe13`. Push only when the Product Owner tells you to.

## 1. The entry (decisions 1, 4; frames A–C)

- **"✨ הצעות ציוד"** goes on the Packing page beside "קטגוריה". The sparkle is the outline icon, not an emoji.
- Gate it like the games (`gameBuildGate`): with no destination it is disabled and shows the mockup's hint, "הוסיפו
  יעד לטיול כדי לקבל הצעות." (frame A).
- It works whether the list is empty, partly packed or fully packed.
- **Approved suggestions show the marker:** the thin outline sparkle on the row, smaller and lighter than the
  participant chip (frames B–C). That includes the three seeded items, which already carry `suggested:true`.
- A personal item appears only in its participant's carousel view, through the existing `visiblePackingItems()`
  (frame C). There is nothing new to build for that.

## 2. Generating (decision 1; frames D, G, H)

- **One tap spends one call of the shared 10.** It sends:
  - the destinations, the trip length (from `startDate` / `endDate`), and the active participants' names and roles;
  - `tripContextForGames()`'s hotels and activities;
  - **every current packing item name**, so nothing already on the list is suggested;
  - the rejected-suggestion history.
  - It never sends confirmation numbers, phone numbers, prices or notes.
- **12 suggestions per call**, each `{text, category, scope:'shared'|'one'|'each', suggestedParticipantIds?,
  reason?}`.
  - Quantity hints stay inside the text ("תחתונים (7)").
  - The model picks the scope, following the scope document's guidance and examples (a swimsuit is `each`, a power
    adapter is `shared`, something tied to one person's role is `one`).
  - Climate comes from the model's general knowledge, not a weather service.
- **On the server,** drop any suggestion whose normalized text (trimmed, lower case, no punctuation) matches a live
  item or a rejected one. Ship whatever is left: there is no retry loop.
- Screens:
  - **Loading (frame D):** reuse the app's existing loading indicator.
  - **Nothing new (frame G):** a calm empty state with one way back, and no retry button.
  - **Failure (frame H):** the copy says the quota was not spent (see section 0), with "נסו שוב" and a way back.

## 3. The review screen (decisions 2, 3; frames E, F)

- Each suggestion is a card: text, category tag, an optional muted reason line, and controls by scope:
  - **`shared`:** no participant control. Approving adds one item with no participants.
  - **`one`:** a single-select of participants, pre-filled when the model suggested someone. It can be cleared to
    shared. Approving adds one item for that participant.
  - **`each`:** `participantCheckboxes()`, **all active participants pre-checked**. The button reads "הוספה ל-N
    משתתפים". **Approving fans out into one separate item per checked participant**, each with a single-element
    `participantIds` and its own `done`.
- **Edit is separate from approving** (frame F): the text, category and participant become editable, and "שמירה"
  returns the card to its normal state, not approved.
- **Category on approval:** an existing category whose name matches (trimmed, case-insensitive) takes the item.
  Otherwise approving creates that category.
- **Reject** removes the card with no confirmation and records it in `state.rejectedPackingSuggestions` as `[{text,
  category, rejectedAt}]`, capped at the 60 most recent and synced like other trip fields. Deleting an approved
  item later is **not** a rejection.
- **"אישור הכול (N)"** with a live count approves every card left, fanning out the `each` ones. It needs no
  confirmation.
- **Additive only (decision 3):** generating again only adds new cards to review. It never touches, reorders or
  removes anything already on the list, packed or not.
- **The review batch is not saved.** Leaving with cards still unreviewed shows a short inline notice that they were
  not kept.

## Quality gate and deployment

Add `tests/beta-0-9-9.mjs`, registered in `package.json`. Cover:

- **The entry:** the button and its gate; the outline marker on suggested items, including the seeded three; the
  carousel filtering an approved `each` item.
- **The server kind** with a mocked model:
  - the context includes the live names and the rejected history, and nothing private;
  - 12 suggestions; the normalized-duplicate drop;
  - one shared call per tap; **a failed call does not spend it**; an empty answer does.
- **The review:**
  - all three scopes;
  - the `each` fan-out into separate items, with unchecking one participant;
  - `one` cleared to shared;
  - edit, then save, without approving;
  - category match versus a new category;
  - rejection recorded and capped at 60;
  - "אישור הכול (N)";
  - generating again leaves existing items, including packed ones, untouched;
  - the leave notice.
- **States:** loading, nothing new, failure.
- Renders of frames A–H.

Run the full gate (`npm run check`, the full suite and the production build). Deploy to `qa` as
**`0.9.9-<build-hash>`**, with the function. **Don't promote it to Production.** Write the implementation report, a
QA brief and a short summary for planning in `docs/versions/V7/0.9.9/`.

## Report back

- Commits and the build identifier, and how the function change was deployed and tested.
- How the quota is spared on a failed call.
- Every new Hebrew string (the Product Owner reviews copy in QA).
- One real batch of 12 the model produced for the QA trip, with the scopes it chose, so planning can judge the
  suggestions.
- Anything in the mockup, the scope or this prompt that didn't fit the code.
- What QA needs:
  - a trip with a destination, dates, at least 3 participants (one with a role such as "בת 4"), and a hotel and an
    activity;
  - a trip with no destination, for the gate;
  - a second device or the Editor, to see approved items sync.
