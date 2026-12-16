# QA brief — Release 1.0 (fixes and data protection)

Build `1.0-73ef86d3` on https://qa--familytripz.netlify.app (phone size). Not in Production. The Firestore and Storage rules were **not changed** in this release, so there is no rules deploy to check; only the site and the `game-content` function changed.

## What you need
- **The Editor account** (`familytriptzs@gmail.com`, already an Editor of QA Test Trip) on a second browser or device.
- **One invited family account** on **Production** (the Product Owner invites it in the app first: "הזמנת משתמש חדש לפי אימייל"). The address is not in this repository.
- **QA Test Trip** (Owner: the Product Owner). Participants include עפרי with the role "בת 4".
- For check 1 only: a **throwaway trip** "QA rules check" created by the Owner, with the Editor's email added under sharing. Do not use a real trip.

## Checks
1. **Rules, live, with the Editor's own token** (not through the app's UI). Sign in as the Editor on qa, open the browser console, paste `EDITOR_RULES_LIVE_CHECK.js`, run `await editorRulesCheck('<throwaway trip id>')`. Expected: delete trip 403 · change `ownerUid` 403 · change `editorEmails` 403 · ordinary field 200 · create one item 200 · delete that one item 200. Then the Owner deletes the throwaway trip in the app. (The developer already ran the same questions in the Firebase Rules Playground against the published rules: Editor deleting the trip = denied, Editor deleting one task = allowed, Owner deleting the trip = allowed.)
2. **The app agrees:** as the Editor, Settings → there is no "מחיקת הטיול" and no "מחיקת נתוני הטיול" for the trip (hidden/blocked since `0.9.3.1`); as the Owner both are there.
3. **Packing, a "one" card.** On QA Test Trip: Packing → "הצעות ציוד מבוססות AI". A card the model marks for one person shows that person selected in "משתתף:" — not "משותף" — and "משתתף" can still be changed to another person or to "משותף". Approve it: the item appears only in that person's own carousel view. Note: the model only marks a card "one" when someone's role reads as a child (here עפרי, "בת 4"); some batches have none, so generate again (each tap uses one of the day's 10 AI calls).
4. **Bingo "מטוס".** Games → בינגו לפי מקום → מטוס → a new board until the three things appear (or open an existing board): "סלפי מצחיק עם נוסע לא מהמשפחה שהסכים", "כפיל שלי", "שלט השירותים פנוי/תפוס". Gone: "כרית צוואר", "מתחת לכיסא", "כוס עם שתייה". A board that already held one of the old things shows the new text in the same cell; a photo already taken for it is still there.
5. **Sign-in for the family (Production).** The invited family account signs in, sees only the trips it belongs to (a trip it is not on is not listed), and — if it is an Editor of a trip — can use Smart Import there (one document, then discard). An account that is **not** invited is turned away.
6. **Regression, quickly:** open Today, Packing, a game, Settings; the build id under Settings reads `1.0-73ef86d3`; the page title reads "Beta 1.0".

## Known, not part of this release
Backups are not switched on yet (the Product Owner decides; see the report). The game secrets stay plain text (accepted).
