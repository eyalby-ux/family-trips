# Production promotion rollback record — Beta `0.9.5.2` (expense tracking corrections)

**Date:** 2026-12-02
**Action:** Promoting Beta `0.9.5.2` (build `0.9.5.2-552260d2`) to Production, authorized in the `0.9.5.3` kickoff (§1: "The Product Owner authorized it on 2026-12-02 after QA round 3") and confirmed directly by the Product Owner in this session ("Promote, then build 0.9.5.3"). Content: `0.9.5` Expense Tracking (the expense form, currency settings, the "עלות הטיול" dashboard, Transport's price), `0.9.5.1` (editable Transport price, Games in the bottom nav, "אריזה" in Today's quick row) and `0.9.5.2` (one decimal, half-day hotel tint, the משתתף view by who paid with a person page, the item page's "עלויות" card), plus the Product Owner's UI polish (`c34ca16`: Hebrew status badge, counts on the Trip Center tiles, compact header, timeline summary wrap, no nested cards on Today, packing selector contrast, no repeated type badge, time before provider, larger calendar icons).
**Acceptance:** QA round 3 of `0.9.5.2` (`QA_RESULTS_0_9_5_2_ROUND3_V1.md`): every check passed; the Editor role was **not** fully tested at the time. Afterwards the Product Owner signed in as an Editor (familytriptzs@gmail.com) on "QA ציר זמן · 45 ימים": the Editor added an expense and changed a currency rate (both seen by the Owner), and the Owner-only erase and delete actions showed no buttons. The developer's full gate (`npm run check`: syntax checks, the whole suite, the production build) was green on this build.

## Prior Production state (replaced)
- **Build identifier:** `0.9.4.1-3bfe2f83`
- **Deploy ID:** `6b084b9cb47feb0161e6e226` (context `production`, published 2026-11-26T15:09:27Z)
- **Confirmed via:** a fresh fetch of `https://familytripz.netlify.app/` immediately before the promotion (`build-version` read `0.9.4.1-3bfe2f83`) and the deploy list.
- **Snapshot saved in this directory:** `production-index-before-promotion.html`.

## New Production state
- **Build identifier:** `0.9.5.2-552260d2` (built from commit `552260d`; only documentation commits since)
- **Deploy ID:** `6b106a466b3a735c1daabc3d` (context `production`, state `ready`)
- **Deployed:** 2026-12-02T18:58:42Z (published) — `netlify deploy --dir dist --prod --no-build`, run by the Development Agent. **Not rebuilt for the promotion.**
- **Verified (fresh cache-bypassed fetches of `https://familytripz.netlify.app`):** `build-version` reads `0.9.5.2-552260d2`; all 11 files of `dist/` return HTTP 200 and are byte-identical to the local `dist/` (identical=11, different=0); the three functions (`/api/familytrips-game-content`, `-smart-import`, `-admin-delete-account`) answer an unsigned POST with 401.

## Artifact
The exact, untouched `dist/` that was on `qa`: before the deploy, `qa` and the local `dist/` were compared file by file with fresh, cache-bypassed fetches (11 of 11 byte-identical, build `0.9.5.2-552260d2`).

## Backend and data
No `firestore.rules` / `storage.rules` / function change. The data model gained, in `0.9.5`, the synced `expenses` collection and the trip field `currencies`; both are read and written by this version and **ignored by `0.9.4.1`**, so a rollback leaves the data in place and the older app simply does not show it. Nothing is migrated or deleted. Trips already holding expenses (the demo trip, the 45-day trip) keep them.

## Rollback command, if needed
```
npx netlify api restoreSiteDeploy --data '{"site_id":"72aed09d-86e4-48f9-901d-0f52f6c16078","deploy_id":"6b084b9cb47feb0161e6e226"}'
```
Then confirm via a fresh fetch of `https://familytripz.netlify.app/` that `build-version` reads `0.9.4.1-3bfe2f83` again. A service worker caches the shell: a device that already loaded `0.9.5.2` may need one reload (or "unregister the service worker") to show the older build.

## Known, carried
The Editor role has had a partial check only (add an expense, change a rate, erase blocked); sharing and item editing as an Editor were not exercised. An expense saved for "everyone" keeps the participants active at that moment (decided; a help line says so). The branch `version/V7` was pushed on 2026-12-02 (`origin/version/V7` at `d13e8cd` at the time of the push).
