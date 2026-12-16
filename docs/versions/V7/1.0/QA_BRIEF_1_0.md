# QA brief — Release 1.0 (fixes and data protection)

Build `1.0-a0e1432d` on https://qa--familytripz.netlify.app (phone size). Not in Production. The site and the `game-content` function changed; **one Firestore rule changed and is already published to the shared project** (the `invitations` read rule: a caller reads their own invitation or, if actively invited, one by address; only an admin lists them). Backups were also switched on in Google Cloud (see the report).

## Pre-promotion phone checklist (about 15 minutes)
On https://qa--familytripz.netlify.app, signed in as the Owner, phone size. Build must read `1.0-a0e1432d` (Settings → אודות). Tick each line; write what you saw for anything that fails.

**A. Bingo "מטוס"**
- [ ] Games → בינגו לפי מקום → מטוס → start a board (new boards until all three appear, or open an existing one).
- [ ] You can find: "סלפי מצחיק עם נוסע לא מהמשפחה שהסכים", "כפיל שלי", "שלט השירותים פנוי/תפוס".
- [ ] You can NOT find: "כרית צוואר", "מתחת לכיסא", "כוס עם שתייה".
- [ ] A board that already existed shows the new text in the same cell (and a photo already taken for it is still there).

**B. Packing, a "one" card** (uses one of the day's 10 AI calls per tap)
- [ ] QA Test Trip → Packing → "הצעות ציוד מבוססות AI" → generate.
- [ ] A card the model marks for one person shows that person selected in "משתתף:", not "משותף". (Not every batch has one: the model marks a card "one" only for someone whose role reads as a child, here עפרי, "בת 4". Generate again, up to 2 more times.)
- [ ] Change "משתתף:" to "משותף" and to another person: both work.
- [ ] Approve a "one" card: the item shows only in that person's own packing view.

**C. No trip selected**
- [ ] Get to the no-trip state: open the qa site in a **private / incognito window** and sign in as the Owner (nothing is remembered there, so the app opens on "הטיולים שלי" with no trip selected).
- [ ] From the trip list, tap Settings (the gear): you still see "הטיולים שלי" with your trips, never "מתחילים מטיול ריק".
- [ ] Tap "QA Test Trip": it opens, and Today shows its data.

**D. Quick walk-through**
- [ ] Today, Timeline, Packing, Games, Settings each open without an error message.
- [ ] Settings → אודות shows `1.0` (no "Beta") and build `1.0-a0e1432d`; the browser tab reads "Family Trips · 1.0".
- [ ] Settings → ניהול מערכת lists the invited addresses (admin); Settings → שיתוף הטיול opens.

**Result:** all four pass → the Product Owner may say "promote 1.0 to production". Any fail → report the line and what you saw; do not promote.

**After promotion, on Production:** one Editor account runs Smart Import with one small document (then discard it), and a Google account that is not invited is turned away (checks 5 below).

## What you need
- **The Editor account** (`familytriptzs@gmail.com`, already an Editor of QA Test Trip) on a second browser or device.
- **One invited family account** on **Production** (the Product Owner invites it in the app first: "הזמנת משתמש חדש לפי אימייל"). The address is not in this repository.
- **QA Test Trip** (Owner: the Product Owner). Participants include עפרי with the role "בת 4".
- For check 1 only: the **throwaway trip** `QA rules check (delete me)` already exists (Owner = the Product Owner, shared with the Editor). Do not use a real trip.

## Checks
1. **Rules, live, with the Editor's own token — ALREADY RUN by the Product Owner on 2026-12-16, all six as expected (see the report); repeat only if the rules change again.** (not through the app's UI). Sign in as the Editor on qa, open the browser console, paste `EDITOR_RULES_LIVE_CHECK.js`, run `await editorRulesCheck('trip-1797421428211-e03091956b873')` (the throwaway trip's id). Expected: delete trip 403 · change `ownerUid` 403 · change `editorEmails` 403 · ordinary field 200 · create one item 200 · delete that one item 200. Then the Owner deletes the throwaway trip in the app. (The developer already ran the same questions in the Firebase Rules Playground against the published rules: Editor deleting the trip = denied, Editor deleting one task = allowed, Owner deleting the trip = allowed.)
2. **The app agrees:** as the Editor, Settings → there is no "מחיקת הטיול" and no "מחיקת נתוני הטיול" for the trip (hidden/blocked since `0.9.3.1`); as the Owner both are there.
3. **Packing, a "one" card.** On QA Test Trip: Packing → "הצעות ציוד מבוססות AI". A card the model marks for one person shows that person selected in "משתתף:" — not "משותף" — and "משתתף" can still be changed to another person or to "משותף". Approve it: the item appears only in that person's own carousel view. Note: the model only marks a card "one" when someone's role reads as a child (here עפרי, "בת 4"); some batches have none, so generate again (each tap uses one of the day's 10 AI calls).
4. **Bingo "מטוס".** Games → בינגו לפי מקום → מטוס → a new board until the three things appear (or open an existing board): "סלפי מצחיק עם נוסע לא מהמשפחה שהסכים", "כפיל שלי", "שלט השירותים פנוי/תפוס". Gone: "כרית צוואר", "מתחת לכיסא", "כוס עם שתייה". A board that already held one of the old things shows the new text in the same cell; a photo already taken for it is still there.
5. **Sign-in for the family (Production) — first half ALREADY DONE by the Product Owner on 2026-12-16 (signed in, sees only its own trips); Smart Import as an Editor on Production: PASS (2026-12-16, after the promotion); still open for later (not testable on 2026-12-16): an uninvited account being turned away.** The invited family account signs in, sees only the trips it belongs to (a trip it is not on is not listed), and — if it is an Editor of a trip — can use Smart Import there (one document, then discard). An account that is **not** invited is turned away.
6. **Regression, quickly:** open Today, Packing, a game, Settings; the build id under Settings reads `1.0-a0e1432d`; the page title reads "Family Trips · 1.0" and "אודות" reads `1.0` (no "Beta").
8. **No trip selected:** sign in with no current trip (or delete the current trip in another browser, then reload): the app shows "הטיולים שלי"; tapping Settings still shows that list, never "מתחילים מטיול ריק"; tapping a trip opens it.
7. **Invitations rule, as the Owner:** Settings → ניהול מערכת lists the invited addresses; Settings → שיתוף הטיול → adding an Editor by address works. **As a not-invited Google account** (any spare account): signing in is turned away, and nothing about the other addresses is visible.

## Known, not part of this release
Backups are on (PITR + daily, 7 days); a restore is a developer task, not a button. The game secrets stay plain text (accepted).
