# Expense entry + currency settings — HMI (v2)

**Status: draft, not yet approved.** Supersedes `MOCKUP_EXPENSE_ENTRY_AND_SETTINGS_V1`. Adds the
"קשר לפריט" (link to item) field to the quick-add form, resolving the Product Owner's direct question —
"so now I have 2 ways to log an expense?" — raised against `V1`. See
`claude/FAMILY_TRIPS_EXPENSE_TRACKING_SCOPE_V1.md` (`V2`) for the full reasoning; this document covers the
HMI consequence of that decision only.

**Files:**
- `MOCKUP_EXPENSE_ENTRY_AND_SETTINGS_V2.html` — 5 frames: the global "+" menu (unchanged), the expense form
  unlinked, the expense form linked to an item, the form with "מי שילם" expanded (unchanged), and the
  currency-settings page (unchanged).
- `MOCKUP_EXPENSE_ENTRY_AND_SETTINGS_V2.md` — this document.

## What changed from v1

Frame B (unlinked) gains one new field, "קשר לפריט (אופציונלי)," placed right after amount/currency and
before תחום — ordered there deliberately, since linking changes what תחום does below it. Frame C is new:
once an item is picked (reusing the app's own existing document-to-item picker, `sourceLinkModal()`, as-is
— no new picker UI invented), תחום becomes a disabled, auto-filled select showing the linked item's own
domain, with a small "נקבע אוטומטית מהפריט המקושר" hint explaining why it's locked; תיאור pre-fills with
the item's own title, still editable, so "מלון קו סמוי" becomes a starting point for "מלון קו סמוי — דמי
שדרוג" rather than something the Product Owner has to retype.

## Why this field exists, restated briefly

An item's own cost field (Hotel/Flight/Insurance/Restaurant, once each is built — see the scope document's
Phase 2) stays the base price, captured at creation time. "קשר לפריט" is for costs that show up *after*
that — an upgrade charged at checkout, a resort fee not on the original confirmation — attributed to the
same item without reopening its edit form. It works against any item today, including Activity and
Transport, which already have their own cost field: linking there is just as valid for an added cost found
later, nothing about this field is gated on which item types still lack their own schema.

## Tokens used

Unchanged from v1: `--bg #FCFAF7`, `--surface #FFFFFF`, `--ink #123F42`, `--muted #726B66`,
`--border #E7E1DA`, `--accent-soft #F9ECE7` (the "הוצאה" tile, frame A), `--teal-soft #E8F3F1` (the linked-
item chip, frame C — the one additional soft tone the spec allows). No new colors.
