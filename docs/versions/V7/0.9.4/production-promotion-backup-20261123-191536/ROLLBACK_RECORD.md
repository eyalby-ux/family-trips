# Production promotion rollback record — Beta `0.9.4` (ניחוש הרגעים, "Guess the Moments")

**Date:** 2026-11-23
**Action:** Promoting Beta `0.9.4` (build `0.9.4-5b5524bd`) to Production on the Product Owner's explicit instruction ("promote 0.9.4 to production"). Content: the new built-in game **ניחוש הרגעים** (no AI, no quota): setup sub-page (sentences per participant, turn length, random or manual teams with swipe), the phone-passing writing stage, two play rounds with a countdown (red in the last 10 s), sound and vibration at time-up, the winner animation and fanfare (winner only), the tie headline, history with a sentences page and "play again with the same sentences".
**Acceptance:** independent QA on real phones, rounds 1 to 3 (`QA_RESULTS_0_9_4_ROUND1/2/3.md`): all items passed or were closed by the PO. Left open by the PO: vibration and beep in a browser without the app installed. The developer's full gate (syntax checks, all tests, build) was green on this exact build.

## Prior Production state (to be replaced)
- **Build identifier:** `0.9.3.3-5cf52fda`
- **Deploy ID:** `6aef59b5582b8598b406daf1` (deployed 2026-11-07T17:02:57Z, state `ready`)
- **Confirmed via:** fresh fetch of `https://familytripz.netlify.app/` immediately before the promotion (`build-version` read `0.9.3.3-5cf52fda`) and the deploy list.
- **Snapshot saved in this directory:** `production-index-before-promotion.html`.

## New Production state
- **Build identifier:** `0.9.4-5b5524bd`
- **Deploy ID:** `6b047500b37cd131676841e7` (context `production`, state `ready`)
- **Deployed:** 2026-11-23T17:17:01Z — `netlify deploy --dir dist --prod --no-build`, run by the Development Agent at the Product Owner's explicit instruction.
- **Verified (fresh cache-bypassed fetches):** `build-version` reads `0.9.4-5b5524bd`; all 11 files of `dist/` return HTTP 200 and are byte-identical to the local `dist/` (identical=11, different=0); the three functions (`/api/familytrips-game-content`, `-smart-import`, `-admin-delete-account`) answer an unauthenticated POST with HTTP 401. **Not done:** no real trip was opened or written on Production (the same code ran on `qa` and was tested on real phones).
- **Backend:** no `firestore.rules` / `storage.rules` / function change.
- **Known, carried:** the browser-without-app vibration and beep was not tested (left open by the PO); the turn timer is not saved across closing the app (by design); the commits since `7b32ab1` are local until pushed from the owner's machine.

## Artifact
The exact, untouched `dist/` that is on `qa`: before the deploy `qa` and the local `dist/` were compared file by file (11 of 11 byte-identical, build `0.9.4-5b5524bd`, built from commit `5b5524b`; only documentation commits since).

## Rollback command, if needed
```
npx netlify api restoreSiteDeploy --data '{"site_id":"72aed09d-86e4-48f9-901d-0f52f6c16078","deploy_id":"6aef59b5582b8598b406daf1"}'
```
Then confirm via a fresh fetch of `https://familytripz.netlify.app/` that `build-version` reads `0.9.3.3-5cf52fda` again. Interface only. **Data note:** a trip that opened `0.9.4` holds a `game-guess-moments` record (settings, a game in progress, history) in its saved games. `0.9.3.3` does not know that game: the data stays in Firestore, unused; how `0.9.3.3` lists an unknown built-in game was not tested.
