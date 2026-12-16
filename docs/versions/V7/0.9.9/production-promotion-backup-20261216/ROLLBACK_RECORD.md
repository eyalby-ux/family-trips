# Production promotion rollback record — Beta `0.9.9` (הצעות ציוד, Smart Packing List)

**Date:** 2026-12-16
**Action:** Promoting build `0.9.9-4c253992` to Production on the Product Owner's explicit instruction ("push it + promote 0.9.9 to production"). Source: `version/V7`, code at `4c25399`; pushed through `8e3248f` (docs after the code are documentation only).

## What this release contains
- **הצעות ציוד** on the Packing page: one AI call (one of the shared 10 a day) returns 12 suggestions reviewed card by card (approve, edit, reject, "אישור הכול (N)"); per-participant fan-out for "each" suggestions; rejected suggestions remembered (60, synced as the trip field `rejectedPackingSuggestions`).
- New server operation `generate_packing` (`netlify/functions/_shared/packing-suggestions.mjs`, routed in `game-content.mjs`). A failed model call is **given back** to the daily quota (`refundDailyQuota`); `consumeDailyQuota` is unchanged.
- The manual packing-item duplicate-name check is skipped when an item's own name is unchanged (siblings of one "each" suggestion share a name).
- No `firestore.rules` or `storage.rules` change; data addition: `rejectedPackingSuggestions` on the trip (defaults to none).

## Prior Production state (replaced)
- **Build identifier:** `0.9.8-4d8efe13`
- **Deploy ID:** `6b218aea2995da05720a60bd` (context `production`, state `ready`, published 2026-12-15T18:46:19Z; confirmed with `getSite` just before the deploy)

## New Production state
- **Build identifier:** `0.9.9-4c253992`
- **Deploy ID:** `6b22621f92509d4198565ac7` (context `production`, state `ready`, published 2026-12-16T10:04:34Z)
- **Deployed:** `netlify deploy --dir dist --prod --no-build`, **not rebuilt**. Before the deploy `qa` and the local `dist/` were compared (11 of 11 identical, build `0.9.9-4c253992`).
- **Verified (fresh fetches of `https://familytripz.netlify.app`):** build `0.9.9-4c253992`; all 11 files identical to the local `dist/`; `familytrips-game-content`, `familytrips-smart-import`, `familytrips-admin-delete-account` answer 401 unsigned.

## QA basis
QA round 1 (`QA_RESULTS_0_9_9_ROUND1.md`): checks 1–13 pass, including sync. Not covered: playing each game through, the games' offline behaviour, a real server-side quota refund, the gate on a trip without a destination (unit-tested).

## Rollback command, if needed
```
npx netlify api restoreSiteDeploy --data '{"site_id":"72aed09d-86e4-48f9-901d-0f52f6c16078","deploy_id":"6b218aea2995da05720a60bd"}'
```
Then confirm via a fresh fetch of `https://familytripz.netlify.app/` that `build-version` reads `0.9.8-4d8efe13` again. Restoring brings back the 0.9.8 functions (`generate_packing` goes away). Trip data already carrying `rejectedPackingSuggestions` is simply ignored by 0.9.8; approved packing items stay as ordinary items.
