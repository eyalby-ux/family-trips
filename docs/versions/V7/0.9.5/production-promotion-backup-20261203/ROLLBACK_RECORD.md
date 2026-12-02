# Production promotion rollback record — Beta `0.9.5.3` (QA round 3 corrections)

**Date:** 2026-12-02 (the backup folder is named `20261203`; the promotion ran on 2026-12-02 at 19:22Z)
**Action:** Promoting Beta `0.9.5.3` (build `0.9.5.3-357b0767`) to Production on the Product Owner's explicit instruction ("promote 0.9.5.3 to production and push it"), given after QA round 1 of `0.9.5.3`. Content: C15 (the packing list's "+ הוספת פריט" on the left), C16 (the ציר הזמן mode control loses "חודש": טיול · שבוע · יום, or טיול · יום for a trip of 7 days or fewer), C17 (the paged trip calendar drops the empty week rows before the trip's first day and after its last), C18 ("סה״כ לפריט" with any linked expense).
**Acceptance:** QA round 1 of `0.9.5.3` (`QA_RESULTS_0_9_5_3_ROUND1_V1.md`): C15, C16, C17 and C18 all PASS. The developer's full gate (`npm run check`: syntax checks, the whole suite, the production build) was green on this build; the live checks on `qa` are in `IMPLEMENTATION_REPORT_0_9_5_3.md`.

## Prior Production state (replaced)
- **Build identifier:** `0.9.5.2-552260d2`
- **Deploy ID:** `6b106a466b3a735c1daabc3d` (context `production`, published 2026-12-02T18:58:42Z)
- **Confirmed via:** a fresh fetch of `https://familytripz.netlify.app/` immediately before the promotion (`build-version` read `0.9.5.2-552260d2`) and the deploy list.
- **Snapshot saved in this directory:** `production-index-before-promotion.html`.

## New Production state
- **Build identifier:** `0.9.5.3-357b0767` (built from commit `357b076`; only documentation commits since)
- **Deploy ID:** `6b106ff4755e82cb0d8cd827` (context `production`, state `ready`)
- **Deployed:** 2026-12-02T19:22:46Z (published) — `netlify deploy --dir dist --prod --no-build`, run by the Development Agent. **Not rebuilt for the promotion.**
- **Verified (fresh cache-bypassed fetches of `https://familytripz.netlify.app`):** `build-version` reads `0.9.5.3-357b0767`; all 11 files of `dist/` return HTTP 200 and are byte-identical to the local `dist/` (identical=11, different=0); the three functions answer an unsigned POST with 401. Before the deploy, `qa` and the local `dist/` were compared the same way (11 of 11 identical, build `0.9.5.3-357b0767`).

## Backend and data
No `firestore.rules` / `storage.rules` / function change, no data-model change. Interface only: a rollback leaves every trip's data as it is.

## Rollback command, if needed
```
npx netlify api restoreSiteDeploy --data '{"site_id":"72aed09d-86e4-48f9-901d-0f52f6c16078","deploy_id":"6b106a466b3a735c1daabc3d"}'
```
Then confirm via a fresh fetch of `https://familytripz.netlify.app/` that `build-version` reads `0.9.5.2-552260d2` again. A service worker caches the shell: a device that already loaded `0.9.5.3` may need one reload (or "unregister the service worker") to show the older build.

## Known, carried
The Editor role has been seen only for adding an expense, changing a rate and the blocked erase and delete buttons. C6 (receipts), participant balances and marking a transfer as done are not built (`0.9.5.4`).
