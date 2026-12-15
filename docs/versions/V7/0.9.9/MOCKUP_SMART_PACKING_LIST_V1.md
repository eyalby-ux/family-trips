# Interactive games — Smart Packing List HMI (v1)

**Status: draft, not yet approved.** First dev-facing mockup round for `0.9.6`, built straight from
`FAMILY_TRIPS_SMART_PACKING_LIST_SCOPE_V1.md` (`V3`) and the Design-canvas round the Product Owner already
reviewed and corrected twice — once resolving the per-participant fan-out (a personal item like a swimsuit
needs its own independent item per participant, not one item shared across several `participantIds`), and
once catching that the canvas needed to actually demonstrate Packing's existing participant carousel
filtering those items correctly rather than showing them all stacked together. Both corrections are already
folded into this mockup, not shown as open questions.

**Files:**
- `MOCKUP_SMART_PACKING_LIST_V1.html` — 8 frames: the Packing page gated before a destination exists, the
  same page once AI suggestions have been approved into it, the participant carousel actually filtering
  those suggestions, the generating/loading state, the review-and-approve screen showing all three
  suggestion scopes at once, that same screen with one suggestion mid-edit, and — added in this revision —
  the two outcomes the first round of this mockup left as an open gap: the model returning nothing new to
  suggest, and the generation call failing outright.
- `MOCKUP_SMART_PACKING_LIST_V1.md` — this document.

## What each frame shows

**Frame A — Packing, gated before a destination exists.** The new AI-suggestions entry card sits right
where it will always sit (beside the existing "+ קטגוריה" action), but shown disabled with the same gating
hint pattern Trivia/Pantomime/`מזכיר לי` already use (`gameBuildGate`) — "הוסיפו יעד לטיול כדי לקבל הצעות."
Everything else on the page is exactly today's existing manual Packing feature, unchanged: the participant
carousel, the one default-seeded category.

**Frame B — Packing, after AI suggestions have been approved, "משותף" (shared) view.** Demonstrates the
entry card once enabled, plus what a family sees after a batch of suggestions has already been approved:
a new "לבוש" category the AI created (not pre-existing), with two shared items (marked with the small
sparkle "✨" to show they were AI-suggested, per the scope document's resolved suggestion-marking decision)
and one manually-added item (no marker) for contrast. **Deliberately not shown here**: the swimsuit item —
because it's a personal, per-participant suggestion, it does not appear at all in the shared view, exactly
matching `visiblePackingItems()`'s real filtering rule. A note on the card says so explicitly, pointing to
Frame C.

**Frame C — Packing, same state as Frame B but viewing one participant ("אייל").** The point of this frame:
show the participant carousel actually filtering, not just existing as decoration. Selecting a participant
adds their own personal items (here, one "בגד ים" with an "אייל" chip) on top of the same shared items Frame
B already showed — confirmed directly against source (`visiblePackingItems()`, `src/v5-app.js`) as the exact
existing rule this app already uses for Packing, not new behavior invented for this feature. This is the
frame that answers the Product Owner's own canvas feedback: a personal AI suggestion, once approved, behaves
exactly like a manually-added personal item always has.

**Frame D — generating/loading state.** Shown after tapping the entry card from Frame A/B, while the
`generate_packing` call is in flight. A simple pulsing icon + status line + dot-loader, in the same spirit
as this app's existing "מנתח…" swaying-palm loading state for Smart Import — this mockup doesn't reuse that
exact component since it's a generic placeholder here, but the Development Agent should reuse the app's own
existing loading-indicator component rather than building a new one, consistent with how every other
generation feature in this app already does.

**Frame E — the review-and-approve screen, showing all three suggestion scopes at once.** Three suggestion
cards, deliberately chosen to each illustrate a different `scope` value from the scope document:
- **"בגד ים" (`scope:'each'`)** — a multi-select of participant chips, pre-checked for everyone, and an
  approve button that reads "הוספה ל-4 משתתפים" rather than a plain "אישור," making the fan-out visible
  before it happens, not just implicit.
- **"משחק קלפים קטן" (`scope:'one'`)** — a single-select dropdown, pre-filled with the model's own specific
  reason ("נועה (הכי צעירה)" — youngest participant), editable before approving.
- **"מתאם חשמל לתאילנד" (`scope:'shared'`)** — no participant control at all; approving adds one shared
  item, same as today's manual flow.

A bulk "אישור הכול" action sits at the bottom — confirmed, not just a working assumption (scope document
`V4`, "Still open," item 4), now with a live count on the button itself (e.g. "אישור הכול (3)"), updated in
this revision's Frames E and F.

**Frame F — the same review screen, with one suggestion mid-edit.** Illustrates the edit path before
approving: the suggestion's own text, category, and participant become editable fields, with a dedicated
"שמירה" action that returns it to the normal suggestion-card state (not yet approved, just edited) rather
than approving it directly — editing and approving stay two separate steps, so a correction doesn't
accidentally also commit the item.

**Frame G — the review screen when the model has nothing new to suggest.** A plain, calm empty state rather
than a blank screen: a checkmark, a short explanation that the existing packing list already seems to cover
what fits the trip, and a single way out (back to Packing). No retry button here — nothing failed, so the
natural next move is to come back later, e.g. after adding activities or participants, not to immediately
re-spend a quota call hoping for a different answer.

**Frame H — the review screen when the generation call itself fails.** A distinct state from Frame G, since
the cause is different: a transient failure, not an empty result. States plainly that the daily quota was
not spent on the failed attempt (this matters because the quota is shared across every AI feature in the
app, not just this one), and offers both a retry and a way back to Packing, side by side rather than forcing
either choice.

## Deliberately not shown

- The manual "+ קטגוריה" / "+ הוספת פריט" flows — both already exist, completely unchanged by this feature.
- Any `confirm()` dialog — none are needed on this screen; rejecting a suggestion discards something that
  was never created, unlike a real delete elsewhere in this app.
- A rejected-suggestion archive view (mirroring the existing document-suggestion "ארכיון הצעות שנדחו" pattern)
  — the scope document proposes rejections are remembered and excluded from future generations, but whether
  the family can ever see or undo that list is not designed here.
- The manual team-assignment-style "approve all, but exclude this one" partial-bulk interaction — "אישור
  הכול" in Frame E is shown as all-or-nothing; a partial bulk select is a plausible refinement, not mocked.

## Open from this round

**All resolved (`V4`):** a design-canvas round (`0.9.6 — הצעות לסוגיות הפתוחות`) proposed a concrete answer
for every item below, and the Product Owner accepted all of them, 2026-11-23. Kept here for traceability,
each now marked with its resolution rather than removed:

1. **RESOLVED:** every piece of copy in every frame — the entry card's title/subtitle, the loading state's
   text, every suggestion card's reason-caption style, the bulk-approve and finish-review button labels —
   is approved as final for `v1`, unchanged from this document's own draft.
2. **RESOLVED:** the final marker is a thin **outline** sparkle, ~10px, not the filled version used
   throughout this mockup's own frames. This mockup keeps the filled emoji "✨" as-is, consistent with this
   document type's own deliberate use of emoji as a dev-facing placeholder (unlike the Design-canvas
   artboards, which never use emoji) — the real implementation should follow the outline treatment shown in
   the design-canvas round, not this mockup's own icon.
3. The sample content (destination-specific suggestions, reasons, category names) is this mockup's own
   invented filler, not real generated output — unchanged, not a decision item.
4. **RESOLVED:** Frames G and H (empty-result and call-failure outcomes) stand as designed. Whether a failed
   attempt should also be logged somewhere so a family doesn't quietly retry into a repeated failure was not
   raised in the design-canvas round and remains undesigned — a genuinely new, smaller gap, not carried
   forward from the original list.
5. Carried from the scope document's own "Still open" list, all now resolved there (`V4`) and reflected in
   this mockup where visible: quantity hints stay folded into item text, not a structured field (item 3);
   bulk "אישור הכול" is confirmed and now shows a live count on the button, per Frames E/F (item 4);
   rejection-memory does not extend to an approved-then-deleted item (item 5); target suggestion count per
   call is fixed at 12 (item 6, not independently visible in this mockup's own sample content); the pending
   review batch stays transient, with a brief inline notice on exit as the one added mitigation (item 7);
   and the model's own `scope` choice does not get a separate review step (item 10).

## Tokens used

Same tokens and CSS patterns as every prior round in this document set — `--bg #FCFAF7`, `--surface
#FFFFFF`, `--ink #123F42`, `--muted #726B66`, `--border #E7E1DA`, `--accent-soft #F9ECE7` (the AI-suggestions
entry card; a suggestion's category tag), `--teal-soft #E8F3F1` (the selected carousel pill; the
multi-select participant chips in Frame E) — reusing the same meaning Pantomime's/Trivia's own setup pickers
already give it (a currently-selected state), not a new use. `--accent` (`#C86442`) marks the sparkle marker
and the loading state's pulsing icon — the same color this document set reserves for something meant to
stand out, not a new use. `--success` (`#2E7D52`) outlines the active edit state in Frame F and marks the
calm checkmark in Frame G's empty state (both read as "nothing wrong here"), reusing `ניחוש הרגעים`'s own
mockup precedent of the same color rather than inventing a new meaning. `--accent` also marks Frame H's
warning icon, consistent with its "stand out, needs attention" use everywhere else in this document. No new
tokens were needed for this feature.
