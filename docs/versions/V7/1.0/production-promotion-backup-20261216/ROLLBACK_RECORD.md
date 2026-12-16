# Production promotion rollback record — Release `1.0` (fixes and data protection)

**Date:** 2026-12-16
**Action:** Promoting build `1.0-a0e1432d` to Production on the Product Owner's explicit instruction ("promote 1.0 to production"). Source: `version/V7`, last code commit `a0e1432`; pushed through `91ac8d4` (the commits after the code are documentation only).

## What this release contains
- Version `1.0`; the page title and "אודות" read plain `1.0` (no "Beta").
- Bingo "מטוס": `plane-7` "סלפי מצחיק עם נוסע לא מהמשפחה שהסכים", `plane-8` "כפיל שלי", `plane-14` "שלט השירותים פנוי/תפוס" (ids unchanged).
- Packing "one" card: the server (`game-content`, `packing-suggestions.mjs`) reads loosely written person references ("P5", "5", a unique first name), so the person is pre-selected.
- With trips but none selected, every screen shows the trip list (Settings used to show the empty-trip page).
- Documentation: `ARCHITECTURE_CURRENT_STATE.md` V17.

## Already live before this promotion (not part of the rollback)
- **`firestore.rules` — `invitations` read rule narrowed** (published in the Firebase console 2026-12-16 13:42 Israel time; qa and Production share the project): `get` = own invitation or, for an actively invited caller, one by address; `list` = admin only. **Restoring the 0.9.9 site does not undo it.** To undo the rule: re-publish the previous rules from the Firebase console's rules history (the entry before "Today 1:42 PM", Sep 28, 2026 18:01), or `git show 1c50545:firestore.rules`. The 0.9.9 client works with the new rule (verified on Production before this promotion: an invited family account signed in and saw only its own trips).
- **Firestore backups switched on** (point-in-time recovery 7 days; daily backup kept 7 days). Not touched by a site rollback.

## Prior Production state (replaced)
- **Build identifier:** `0.9.9-4c253992`
- **Deploy ID:** `6b22621f92509d4198565ac7` (context `production`, state `ready`, published 2026-12-16T10:04:34Z; confirmed with `getSite` just before the deploy)

## New Production state
- **Build identifier:** `1.0-a0e1432d`
- **Deploy ID:** `6b22dc34bd9f6091dd52c90b` (context `production`, state `ready`, published 2026-12-16T18:45:24Z)
- **Deployed:** `netlify deploy --dir dist --prod --no-build`, **not rebuilt**. Before the deploy `qa` and the local `dist/` were compared: 11 of 11 identical, build `1.0-a0e1432d`.
- **Verified (fresh fetches of `https://familytripz.netlify.app`):** build `1.0-a0e1432d`; all 11 files identical to the local `dist/`; `familytrips-game-content`, `familytrips-smart-import`, `familytrips-admin-delete-account` answer 401 unsigned.

## QA basis
- Pre-promotion phone checklist A–D: all pass (`QA_RESULTS_1_0_PHONE_CHECKLIST.md`).
- Editor's own token against Firestore: delete trip 403, change `ownerUid` 403, change `editorEmails` 403, ordinary field 200, one item created and deleted 200.
- Production sign-in by an invited family account: signed in, sees only its own trips.
- **Run on Production after the promotion (Product Owner, 2026-12-16): Smart Import as an Editor — pass** (an invited family account used it on a trip it can edit).
- **Not run (Product Owner could not test it on 2026-12-16; open for later):** a Google account that is not invited being turned away on Production. Unchanged by 1.0 in the app; the `invitations` read rule now also lets such an account read only its own (non-existent) invitation.

## Rollback command, if needed
```
npx netlify api restoreSiteDeploy --data '{"site_id":"72aed09d-86e4-48f9-901d-0f52f6c16078","deploy_id":"6b22621f92509d4198565ac7"}'
```
Then confirm via a fresh fetch of `https://familytripz.netlify.app/` that `build-version` reads `0.9.9-4c253992` again. Restoring brings back the 0.9.9 functions (`generate_packing` returns to its 0.9.9 reading of person references). No data migration is involved in either direction; the 0.9.9 app reads everything 1.0 wrote.
