# Production promotion rollback record — Beta `0.9.5.4` (balances, recorded transfers, receipts, Smart Import price)

**Date:** 2026-12-05
**Action:** Promoting Beta `0.9.5.4` (build `0.9.5.4-ab73044d`) to Production on the Product Owner's explicit instruction ("promote 0.9.5.4 to production"), given after QA round 1 of `0.9.5.4` was closed. Content: participant balances with suggested transfers and the balance bar on the משתתף view (C20); recorded transfers ("סימון העברה", never an expense: the trip total is unchanged); one receipt per expense (C6: photo or PDF, stored under `trips/{tripId}/sources/{expenseId}/`, offline upload, replace / remove / delete delete the object, the trip erase sweeps them); Smart Import's Transport price into the price field (C19); the wrapping linked-item chip of the expense form; the fix that moves a settled person's cents onto the largest balance so a balance and its suggestion read the same.
**Acceptance:** QA round 1 of `0.9.5.4` (`QA_RESULTS_0_9_5_4_ROUND1_V1.md`, closed 2026-12-05): every check passes, including the Editor role, the offline receipt flow and the phone camera, and the Low rounding finding is closed. The developer's full gate (`npm run check`: syntax checks, the whole suite, the production build) was green on this build, and the balances and suggestions were re-checked live on the 45-day trip (every balance equals the suggestions that settle it).

## Prior Production state (replaced)
- **Build identifier:** `0.9.5.3-357b0767`
- **Deploy ID:** `6b106ff4755e82cb0d8cd827` (context `production`, published 2026-12-02T19:22:46Z)
- **Confirmed via:** a fresh fetch of `https://familytripz.netlify.app/` immediately before the promotion (`build-version` read `0.9.5.3-357b0767`) and the deploy list.
- **Snapshot saved in this directory:** `production-index-before-promotion.html`.

## New Production state
- **Build identifier:** `0.9.5.4-ab73044d` (built from commit `ab73044`; only documentation commits since)
- **Deploy ID:** `6b13cd8bd7e0d8e848be4e77` (context `production`, state `ready`)
- **Deployed:** 2026-12-05T08:38:47Z (published) — `netlify deploy --dir dist --prod --no-build`, run by the Development Agent. **Not rebuilt for the promotion.**
- **Verified (fresh cache-bypassed fetches of `https://familytripz.netlify.app`):** `build-version` reads `0.9.5.4-ab73044d`; all 11 files of `dist/` return HTTP 200 and are byte-identical to the local `dist/` (identical=11, different=0); the three functions (`/api/familytrips-game-content`, `-smart-import`, `-admin-delete-account`) answer an unsigned POST with 401. Before the deploy, `qa` and the local `dist/` were compared the same way (11 of 11 identical, build `0.9.5.4-ab73044d`).

## Backend and data
No `firestore.rules`, `storage.rules` or function change, and no Firebase deployment. **The data model gained a synced `transfers` collection** (records `{id, fromId, toId, amount, currency, date, createdAt}`) **and an optional `receipt` field on an expense** (`{path, name, type, size, pending?, v?}`, `null` when none; the file itself is a Storage object under `trips/{tripId}/sources/{expenseId}/`). Both are read and written by this version and **ignored by `0.9.5.3` and older**; a rollback changes the interface only and leaves the data where it is. Two things to know if a rollback is ever used: an older app does not show or delete the receipts' Storage objects, and a "מחיקת נתוני הטיול" run from the older app would clear every synced collection it knows, **not** `transfers`, and would **not** sweep the receipts under `sources/` (the receipts' paths are kept on the expenses, which it does delete, so those objects would be orphaned). The full-account delete removes the whole `trips/{id}/` prefix and every subcollection in either version.

## Rollback command, if needed
```
npx netlify api restoreSiteDeploy --data '{"site_id":"72aed09d-86e4-48f9-901d-0f52f6c16078","deploy_id":"6b106ff4755e82cb0d8cd827"}'
```
Then confirm via a fresh fetch of `https://familytripz.netlify.app/` that `build-version` reads `0.9.5.3-357b0767` again. A service worker caches the shell: a device that already loaded `0.9.5.4` may need one reload (or "unregister the service worker") to show the older build.

## Known, carried
Nobody is paid and no payment service is connected: balances are display figures and a transfer is a record. Balances show in ₪ only; item prices with no payer and amounts with no rate are left out and named. An uploaded receipt can be replaced or removed only online. Adding an active participant later still turns earlier "everyone" expenses into subset ones (decided). Phase 2 (price fields for Flight, Hotel, Insurance, Restaurant and Attraction) is not built.
