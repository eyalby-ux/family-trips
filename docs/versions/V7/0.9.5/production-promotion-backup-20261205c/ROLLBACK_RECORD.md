# Production promotion rollback record — Beta `0.9.5.5`, spacing fix on Today's quick access (build `0.9.5.5-2b92fceb`)

**Date:** 2026-12-05 (the third promotion of the day: `0.9.5.4`, then `0.9.5.5`, now this CSS fix; the backup folder carries the suffix `c`)
**Action:** Promoting build `0.9.5.5-2b92fceb` to Production on the Product Owner's explicit instruction ("promote it to production and push it"). It is `0.9.5.5` plus **one CSS change**, commit `2b92fce`: on Today, the tiles of "גישה מהירה" touched their heading row (a gap of 0) while being 10.4 px apart from each other; the same gap now separates them from the heading (`.quick-head+.quick-grid{margin-top:.65rem}`, one rule in `src/styles.css`, with a test). No version bump, no code or data change, no function change. The fix was seen on `qa` (the heading-to-tiles gap measures 10 px, the tile gap 10.4 px both ways) and the full gate (`npm run check`) was green; it had no separate QA round (a one-rule spacing change requested by the Product Owner from his own screenshot).

## Prior Production state (replaced)
- **Build identifier:** `0.9.5.5-a5b002a9`
- **Deploy ID:** `6b14742ace11998b07bb98ef` (context `production`, published 2026-12-05T20:29:48Z)
- **Confirmed via:** a fresh fetch of `https://familytripz.netlify.app/` immediately before the promotion (`build-version` read `0.9.5.5-a5b002a9`).
- **Snapshot saved in this directory:** `production-index-before-promotion.html`.

## New Production state
- **Build identifier:** `0.9.5.5-2b92fceb` (built from commit `2b92fce`)
- **Deploy ID:** `6b147682964d0a6fae6a2aa4` (context `production`, state `ready`)
- **Deployed:** 2026-12-05T20:39:42Z (published) — `netlify deploy --dir dist --prod --no-build`, run by the Development Agent. **Not rebuilt for the promotion.**
- **Verified (fresh cache-bypassed fetches of `https://familytripz.netlify.app`):** `build-version` reads `0.9.5.5-2b92fceb`; all 11 files of `dist/` return HTTP 200 and are byte-identical to the local `dist/` (identical=11, different=0); the three functions answer an unsigned POST with 401. Before the deploy, `qa` and the local `dist/` were compared the same way (11 of 11 identical).

## Backend and data
None: no rules, function or data-model change. The Smart Import function is the same as in `0.9.5.5-a5b002a9`.

## Rollback command, if needed
```
npx netlify api restoreSiteDeploy --data '{"site_id":"72aed09d-86e4-48f9-901d-0f52f6c16078","deploy_id":"6b14742ace11998b07bb98ef"}'
```
Then confirm via a fresh fetch of `https://familytripz.netlify.app/` that `build-version` reads `0.9.5.5-a5b002a9` again. A service worker caches the shell: a device that already loaded this build may need one reload (or "unregister the service worker") to show the older one.

## Known, carried
As recorded for `0.9.5.5` (`production-promotion-backup-20261205b/ROLLBACK_RECORD.md`): the Medium Smart Import hotel-voucher misread (an amount payable at the hotel can be read as the booking price; check the "מחיר" on the review screen), the multi-leg flight total on the first leg only, no automatic duplicate check. The third tile of the quick-access grid is taller than the other two when its title wraps (left as it is).
