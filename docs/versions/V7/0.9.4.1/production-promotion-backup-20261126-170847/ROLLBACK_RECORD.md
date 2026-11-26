# Production promotion rollback record — Beta `0.9.4.1` (ציר הזמן redesign, Phase A)

**Date:** 2026-11-26
**Action:** Promoting Beta `0.9.4.1` (build `0.9.4.1-3bfe2f83`) to Production on the Product Owner's explicit instruction ("promote to production", given after QA round 3). Content: the redesigned ציר הזמן — the טיול / חודש / שבוע / יום control, the "לינה" strip (nights per hotel, rental lanes, tonight dot), a trip calendar with hotel-tinted days and category icon chips, the week matrix, the day timeline (done / next / upcoming, free time), swipe between days, weeks and months with the ticket motion, the flights and hotels counts opening מרכז הטיול, the "לכל הטיול" sheet; UI only.
**Acceptance:** independent QA on real phones, rounds 1 to 3 (`QA_RESULTS_0_9_4_1_TIMELINE_ROUND_V1.md`, `QA_RESULTS_0_9_4_1_ROUND2.md`, round 3 reported by the QA agent: build check, P94.1-P4, W1 and the regression pass all PASS, nothing blocking). The developer's full gate (`npm run check`: syntax checks, the whole suite, production build) was green on this build; `tests/beta-0-9-4-1.mjs` has 28 tests including renders of the real view code.

## Prior Production state (to be replaced)
- **Build identifier:** `0.9.4-5b5524bd`
- **Deploy ID:** `6b047500b37cd131676841e7` (context `production`, state `ready`, published 2026-11-23T17:17:01Z)
- **Confirmed via:** fresh fetch of `https://familytripz.netlify.app/` immediately before the promotion (`build-version` read `0.9.4-5b5524bd`) and the deploy list.
- **Snapshot saved in this directory:** `production-index-before-promotion.html`.

## New Production state
- **Build identifier:** `0.9.4.1-3bfe2f83` (built from commit `3bfe2f8`; only documentation commits since)
- **Deploy ID:** `6b084b9cb47feb0161e6e226` (context `production`, state `ready`)
- **Deployed:** 2026-11-26T15:09:27Z (published) — `netlify deploy --dir dist --prod --no-build`, run by the Development Agent at the Product Owner's explicit instruction.
- **Verified (fresh cache-bypassed fetches of `https://familytripz.netlify.app`):** `build-version` reads `0.9.4.1-3bfe2f83`; all 11 files of `dist/` return HTTP 200 and are byte-identical to the local `dist/` (identical=11, different=0); the three functions (`/api/familytrips-game-content`, `-smart-import`, `-admin-delete-account`) answer an unsigned POST with 401. No real trip was opened on Production.

## Artifact
The exact, untouched `dist/` that is on `qa`: before the deploy `qa` and the local `dist/` were compared file by file with fresh, cache-bypassed fetches (11 of 11 byte-identical, build `0.9.4.1-3bfe2f83`); the three functions answered an unsigned POST with 401.

## Backend
No `firestore.rules` / `storage.rules` / function change; no data-model change.

## Rollback command, if needed
```
npx netlify api restoreSiteDeploy --data '{"site_id":"72aed09d-86e4-48f9-901d-0f52f6c16078","deploy_id":"6b047500b37cd131676841e7"}'
```
Then confirm via a fresh fetch of `https://familytripz.netlify.app/` that `build-version` reads `0.9.4-5b5524bd` again. Interface only: 0.9.4.1 writes nothing new to any trip's data.

## Known, carried
The activity is one generic amber chip (Phase A); no travel time between items; the device and browser of round 2's swipe check were not recorded; the Pai segment was confirmed only as part of "hotel segments" (round 3 asked again). The branch is local until pushed from the owner's machine.
