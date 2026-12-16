# FamilyTrips — Release 1.0 to 1.2 (the Thailand-trip release) — scope

**Document revision:** `V1` · 2026-12-16 · Status: **scoped with the Product Owner; `1.0` kickoff written (`PROMPT_FOR_CLAUDE_CODE_1_0_FIXES_AND_DATA_PROTECTION_KICKOFF_V1.md`).**
Decided by the Product Owner one question at a time on 2026-12-16. This replaces the plan's "RC 0.10 — Thailand
Release Candidate".

## Why

Beta 0.9 is complete: `0.9.9-4c253992` is live. **The Thailand trip starts on 7 January 2027.** What is left before
it is the Release Candidate work the plan has always described:

- bug fixes;
- data protection;
- reliability;
- offline checks on real phones;
- a final acceptance test of the real trip.

There are no new features unless something critical blocks the trip.

## Decisions

1. **Three small releases, named `1.0`, `1.1` and `1.2`** (instead of one `0.10`):
   - `1.0`: fixes and data protection.
   - `1.1`: an overall HMI check with its fixes, then reliability, offline and second-device checks on real phones.
   - `1.2`: the final acceptance test of the real Thailand trip. The trip runs on `1.2`, or on its last fix.

   Each release gets a short QA round of its own.
2. **Timing:** the trip starts on 7 January 2027, and **`1.2` is done next week** (the week of 21 December 2026).
   `1.0` ships this week, and `1.1` follows straight after. That leaves about two weeks of buffer before the flight.
3. **Permissions in the database rules** (`1.0`): close the gap that only the app enforces today. See "What the
   rules can and can't do" below: planning found that part of it is already closed.
4. **The game secrets stay as they are:** the 21 שאלות secret and the המתחזה word list are stored as plain text in
   the trip data. This is accepted and noted, with no work.
5. **Who signs in:** the Product Owner gives the family's emails. Planning found that this needs no developer
   change, since the app's own invitation screen is the allowlist (see below). `1.0` QA checks that one invited
   family account signs in and sees only its trips.
6. **AI cost:** the developer reports the AI usage and cost so far from Netlify, and the Product Owner sets a
   monthly spending cap in the Netlify dashboard (the developer says where). This is a `1.0` item.
7. **Leftovers in `1.0`:**
   - the packing suggestion for one person starts with that person chosen, not "משותף";
   - a review of Bingo's "מטוס" items (the Product Owner reviews the original 16; any changes go into `1.0`);
   - an update of `ARCHITECTURE_CURRENT_STATE.md`;
   - a check of what exists today to get a trip's data out, or to restore it, if something goes wrong.

8. **An overall HMI check in `1.1`** (Product Owner, 2026-12-16):
   - The Development Agent runs the **design-critique skill** (the Product Owner's plugin skill
     `64191f50-3277-408e-9eca-3ef47f62a254:design-critique`) over every main screen of the app, at phone size. If the
     skill isn't available in the developer's environment, they say so to the Product Owner before starting, rather
     than doing a review of their own.
   - **What gets fixed before the trip:** every High finding, plus the Medium findings that are small (copy, spacing,
     contrast, touch targets). Larger Medium and all Low findings go into a list for after the trip.
   - **The Product Owner approves the list of fixes before any fix starts.** Everything stays inside "no new
     features": fixes to existing screens only.

## Checked read-only in the repository (`2fe6d08`)

- **What the rules can and can't do:**
  - `firestore.rules` already allows **deleting a trip** only to its Owner (`allow delete: if isInvited() &&
    isOwner(resource)`). Changes to `ownerUid` and `editorEmails` are also guarded.
  - **"מחיקת נתוני הטיול" (erase the trip's data)**, however, is many ordinary deletes of the trip's items. An Editor
    is allowed to delete items one at a time (a task, a shopping item), so the rules cannot tell "erase everything"
    apart from normal edits.
  - So `1.0` asks the developer to: confirm the trip-delete rule with the Editor account; confirm and record that
    the app blocks an Editor's erase (`isTripOwner()` since `0.9.3.1`); and propose the smallest rule-level
    protection, if any, that doesn't block an Editor's own deletes. The real safety net is a way to restore data
    (the backup check, decision 7).
- **Who signs in:** since `0.7.5`, both the app and Smart Import read the same `invitations/{email}` collection
  (`smart-import-auth.mjs`; the old `FAMILYTRIPS_ALLOWED_EMAILS` env var is gone). The Owner invites people in the
  app ("הזמנת משתמש חדש לפי אימייל"). **The Product Owner can add the family directly in the app**; the developer
  only confirms it on Production.
- **Bingo "מטוס":** its original 16 (`plane-1`…`plane-16`, added in `0.9.3.3` "for PO review") include
  "סלפי עם דייל/ת" (kept by the Product Owner on 2026-12-05). The 32 added in `0.9.7` were approved then.

## 1.0 — fixes and data protection

1. Permissions: as in "What the rules can and can't do" above.
2. AI usage and cost report; where to set the monthly cap.
3. Packing: a `one` suggestion pre-selects the participant the model suggested.
4. Bingo "מטוס": the Product Owner's changes to the original 16, if any.
5. Backup and restore: report what exists today to export a trip or restore it (Firestore backups or point-in-time
   recovery, an export in the app, anything else), and recommend the smallest step that makes losing the trip's
   data recoverable before 7 January.
6. `ARCHITECTURE_CURRENT_STATE.md` brought up to date (documentation only).
7. QA: the Editor account cannot delete the trip; an invited family account signs in and sees only its trips;
   packing pre-selection; the Bingo changes.

## 1.1 — the HMI check, then reliability, offline and second device (real phones)

**First, the HMI check (decision 8):**
1. The developer runs the design-critique skill over the main screens: Today, Timeline, an item's page, Documents,
   Smart Import and its review, Expenses (dashboard, entry, participant view, balances), Packing (with the
   suggestions), Tasks and Shopping, Settings and participants, the games list, and each game's main screens.
2. They send the Product Owner the findings ranked by severity, with the proposed fix list.
3. Once the Product Owner approves the list, they fix it and deploy to `qa`.

**Then the real-phone checks**, run in the same QA round, with fixes for whatever fails:

- the games offline and played to the end, where the game allows it (Bingo, Pantomime, ניחוש הרגעים, משתתף עונה
  in 21 שאלות, סיפור בהמשכים and המתחזה from a saved list);
- המתחזה on a second device;
- סיפור בהמשכים: no word returns in the same game;
- Bingo: the 48 things per place and the 10-board cap;
- an installed-app cold start with no connection (the trip's data and documents open);
- a failed AI call giving the quota back (a real failure if one can be produced safely);
- sync between two phones after one of them was offline (an item added offline appears on the other phone after
  reconnecting).

## 1.2 — the Thailand-trip acceptance

- The real trip loaded in Production: flights, hotels, insurance, activities, transport, participants, documents and
  expenses.
- A walk-through as on the road: Today, Timeline, an item's details and documents, check-in and check-out, tickets,
  expenses and balances, packing, and the games.
- Done on two phones (the Product Owner's and a family member's), partly offline.
- Fix what blocks; anything else waits until after the trip.

## Not in scope

New features; the encryption of game secrets (decision 4); anything not needed for the trip.

## 1.0 outcome (2026-12-16)

Live in Production as `1.0-a0e1432d` (rollback to `0.9.9-4c253992`); pushed, origin = `85d8a54`.

- **Permissions:** the live check with the Editor's token gave the expected result on all six actions. Deleting the
  trip and changing `ownerUid` or `editorEmails` are refused; an ordinary field, creating one item and deleting
  that one item are allowed. Erase protection: no rule can separate "erase all" from single deletes, so nothing was
  built and backups are the safety net.
- **New finding, fixed:** any signed-in Google account could read the whole `invitations` collection (the family's
  emails). The rule is narrowed and published: a caller reads only their own invitation, an invited caller can look
  up one address, and only an admin lists.
- **Backups:** Firestore point-in-time recovery (7 days) and a daily backup kept for 7 days are on, at well under $1 a
  month. A restore goes to a new database and is a developer task. Storage has only the default 7-day soft delete,
  and there is no in-app export.
- **AI cost:** about $0.0024 a call, about $1.6 since August. Netlify's AI usage limit covers Agent Runners only,
  not AI Gateway, so no cap was set. The app's own quota (10 calls per account a day) is the ceiling.
- **Done:** the Bingo "מטוס" labels; the packing pre-selection (it already worked, and the model's reference is now
  read loosely); the architecture document (`V17`); family sign-in and Smart Import as an Editor on Production; a
  fix for Settings being a dead end when no trip is selected.
- **Open:** a non-invited account being turned away (carried to `1.1`); the throwaway trip "QA rules check (delete
  me)" still to be deleted.

## Next

1. ~~The `1.0` kickoff~~ Written 2026-12-16; `1.0` live 2026-12-16.
2. ~~The Bingo "מטוס" review~~ Done 2026-12-16: `plane-7` "כרית צוואר" is now "סלפי מצחיק עם נוסע לא מהמשפחה שהסכים",
   `plane-8` "מתחת לכיסא" is now "כפיל שלי" and `plane-14` "כוס עם שתייה" is now "שלט השירותים פנוי/תפוס"; the other 13 stay (`PROMPT_FOR_CLAUDE_CODE_1_0_ADDENDUM_BINGO_PLANE_V1.md`).
3. ~~The `1.1` kickoff~~ Written 2026-12-16 (`PROMPT_FOR_CLAUDE_CODE_1_1_HMI_CHECK_AND_REAL_PHONE_KICKOFF_V1.md`).
4. The `1.2` acceptance session.
