# QA brief — Beta 0.9.9 "הצעות ציוד"

Build `0.9.9-4c253992` on https://qa--familytripz.netlify.app (phone size). Not in Production.

## Set-up
- A trip with a destination, dates, **at least 3 active participants, one with a role like "בת 4"** (the role field), one hotel and one activity.
- A trip **with no destination** (for the gate).
- A second device or an Editor account (to see the sync of rejected suggestions).
- Note: each real "הצעות ציוד" tap uses one of the shared 10 AI calls a day (a failed try is given back).

## Checks
1. **Entry/gate.** Packing page: "הצעות ציוד מבוססות AI" card under "קטגוריה". No destination → disabled with "הוסיפו יעד לטיול כדי לקבל הצעות." Offline → disabled with a hint. Works with an empty, partly packed and fully packed list.
2. **Marker.** A small thin outline sparkle (not an emoji) before the name on every approved suggestion and on the three seeded items (דרכונים, ביטוח נסיעות, כרטיסי אשראי).
3. **Generate.** One tap → loading (palm) → up to 12 cards with text, category tag, a short reason.
4. **Scopes.** shared (no control) · one (a single choice, clearable to "משותף") · each (everyone ticked, button "הוספה ל-N משתתפים", N follows the ticks). A child's role should make the model name that child for a "one" card.
5. **Approve.** each → one separate item per ticked person; the item shows only in that person's carousel view; ticking/packing one does not affect another. Unticked person gets nothing.
6. **Category.** An existing category (any case, trimmed) takes the item; otherwise a new one is created. Nothing existing moves or changes, packed items stay packed.
7. **Edit.** Pencil → text/category fields, "בעריכה", "שמירה" returns the card, still unapproved; nothing reaches the list; the card is not counted in "אישור הכול (N)".
8. **Reject.** X removes the card without a question. Generate again: a rejected suggestion should not come back. Deleting an approved item from the list is NOT a rejection (it may be suggested again).
9. **אישור הכול (N).** Live count, no confirmation, "each" cards fan out.
10. **Leave.** Back/tab with cards left → "ההצעות שלא נבדקו לא נשמרו." Finishing all cards → no notice.
11. **Nothing new / failure.** A trip whose list already covers everything may give "אין הצעות חדשות כרגע" (no retry button; it counts as a call). For a failure (airplane mode right after tapping, or a throttled network): "לא הצלחנו להכין הצעות", "נסו שוב", way back; the failed try must not use up one of the day's 10 calls (ask the developer to read the day's counter if in doubt).
12. **Sync.** Reject on one device; on the second device generate again — the rejected text should not return.
13. **Regression.** Manual add/edit/delete of packing items (including editing one of the separate "each" items), the participant carousel, the games (Imposter etc.).
