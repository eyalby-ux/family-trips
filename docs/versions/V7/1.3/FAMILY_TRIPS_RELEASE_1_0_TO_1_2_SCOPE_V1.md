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

## 1.1 and the 1.2 build (2026-12-16)

- **1.1, built and on `qa`:**
  - The design-critique pass is in `HMI_CRITIQUE_1_1.md`, including a second reviewer's five findings. The Product
    Owner approved the before-the-trip list, and the 14 items (H1, H2a, H2b, H3, M1–M10) were fixed. Examples:
    44 px tick boxes, sticky Smart Import review actions, bidi text, the game rules folded behind "איך משחקים",
    and "אין יתרה פתוחה". The after-the-trip list (M11–M16, L1–L10) waits.
  - A separate code review added three security fixes (`2d4fcbc`): `javascript:` links are blocked at render; a
    per-account ceiling on 21 שאלות AI calls; the trip check fails closed on errors. Findings 4–9 of that review
    are not fixed.
- **The 1.2 build** (`7b8b62d`, `qa` = `1.2-7b8b62d5`): the legacy Netlify Blobs trip-ownership fallback is removed,
  on the Product Owner's confirmation that no unmigrated trips remain. A trip that Firestore doesn't have now gets
  "הטיול לא נמצא בשרת…" for Smart Import and the AI games. **Open the real Thailand trip once with a connection
  before travelling.**
- **So "1.2" is now the build the trip runs on:** `1.1` plus this fix. The real-phone checklist
  (`QA_PHONE_CHECKLIST_1_1.md`, sections 1–11) and the real-trip acceptance both run on it. `1.1` is not promoted
  on its own. Production stays `1.0-a0e1432d` until then.

## 1.2 outcome: live on Production (2026-12-17)

Checked read-only in the repository: `version/V7` = `origin/version/V7` = `b29332c`.

- **Live:** Production runs `1.2-b8409409` (commit `b840940`, deploy `6b2449f39864f6ea8f970ba3`). The developer
  checked 12/12 files against the build and confirmed the functions return 401 when unsigned. The rollback to
  `1.0-a0e1432d` (deploy `6b22621f92509d4198565ac7`) is written in `IMPLEMENTATION_REPORT_1_1.md`.
- **QA round 1** (`1.2-d555648d`, `docs/versions/V7/1.2/QA_RESULTS_1_2_ROUND1_V1.md`) found three blockers:
  - 8.1: an uninvited account reached an empty welcome screen;
  - 5.2: a PDF didn't open offline;
  - 5.3: a photo didn't show offline.
- **The fixes** (`146e2e7`, `95c1301`, `b840940`):
  - a refusal screen when the account has no active invitation;
  - documents open from a copy kept on the device;
  - the trip's documents download in the background (Wi-Fi only, up to 25 MB each);
  - Settings › אודות shows "N מתוך M מסמכים שמורים במכשיר".
- **QA round 2** (`1.2-95c13019`): 13.1 and 13.3 passed. 13.2 passed with a condition: the PDF opened offline only
  after it had been opened once. So the background download of a PDF that was never opened isn't proven yet.
  QA didn't run 13.4 (8.1 re-run), and the documents counter (`b840940`) wasn't in either QA round.
- **Not run on Production:**
  - the refusal screen with an uninvited account (seen on `qa` from a PO screenshot);
  - Smart Import as an Editor;
  - the real-trip acceptance. QA was not allowed to touch תאילנד 2027.
- **Moved to 1.3:** ניחוש הרגעים has no closed "איך משחקים" row; the המתחזה reveal-card text is too small.
- **Repository note:** `QA_RESULTS_1_2_ROUND1_V1.md` contains the Google address of the account used for 8.1.
  Replace it with "the test account" in the next docs commit.

### Before the flight (7 January 2027), on Production

1. Every family phone opens the app once online, so it updates to `1.2`.
2. On each phone, on Wi-Fi: open תאילנד 2027 and leave it open until Settings › אודות shows all documents saved.
3. Airplane mode: open a PDF that was **never opened on that phone**, and a photo. Both should open. This closes 13.2.
4. Sign in with an account that is **not invited** (private window): the refusal screen appears. This closes 8.1/13.4.
5. One family Editor runs one Smart Import.
6. If anything blocks, roll back with the command in the report, or ask for a fix.

## Next

1. ~~The `1.0` kickoff~~ Written 2026-12-16; `1.0` live 2026-12-16.
2. ~~The Bingo "מטוס" review~~ Done 2026-12-16: `plane-7` "כרית צוואר" is now "סלפי מצחיק עם נוסע לא מהמשפחה שהסכים",
   `plane-8` "מתחת לכיסא" is now "כפיל שלי" and `plane-14` "כוס עם שתייה" is now "שלט השירותים פנוי/תפוס"; the other 13 stay (`PROMPT_FOR_CLAUDE_CODE_1_0_ADDENDUM_BINGO_PLANE_V1.md`).
3. ~~The `1.1` kickoff~~ Written 2026-12-16 (`PROMPT_FOR_CLAUDE_CODE_1_1_HMI_CHECK_AND_REAL_PHONE_KICKOFF_V1.md`).
4. ~~The `1.2` acceptance session~~ `1.2` promoted on 2026-12-17 after two QA rounds. The real-trip checks are now
   "Before the flight" above.
5. **`1.3`, now** (Product Owner, 2026-12-17): Today after the trip, the two `1.2` QA leftovers, the HMI Low items
   L1–L10 and code-review findings 4–9 (proposed first). Promoted by **31 December 2026**, or the trip stays on `1.2`.
   The "Before the flight" checks then run on `1.3`. Kickoff: `PROMPT_FOR_CLAUDE_CODE_1_3_TODAY_AFTER_TRIP_AND_FIXES_KICKOFF_V1.md`.
