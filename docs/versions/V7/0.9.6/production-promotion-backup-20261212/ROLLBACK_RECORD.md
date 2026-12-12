# Production promotion rollback record — Beta `0.9.6`, "21 שאלות" played by the app (build `0.9.6-dbbed853`)

**Date:** 2026-12-12
**Action:** Promoting build `0.9.6-dbbed853` to Production on the Product Owner's explicit instruction ("promote 0.9.6 to production"). Source: `version/V7` at `dbbed85` (pushed to origin at `05a46a9`, docs only after the build). Round 1 of QA was closed on 2026-12-12; the round-2 findings were hardened (see `IMPLEMENTATION_REPORT_0_9_6_ROUND1_FOLLOWUPS.md`).

## What this release contains
- **"21 שאלות"** (the built-in 20 שאלות, renamed): the app picks a secret in one of eight categories or the family's own, answers yes/no questions, checks guesses, and records the family's best; a participant can also answer. Microphone input, resume, give-up, offline participant mode.
- **Backend:** `netlify/functions/game-content.mjs` + `_shared/twenty-one.mjs` (three new operations); per-trip daily counters in the `familytrips-smart-import-control` blob store. **10 AI games per trip per UTC day** (env `FAMILYTRIPS_GAME_DAILY_LIMIT` is not set); answers and guess checks bounded at 600 a day per trip. The answer step runs at medium reasoning and states the real fact before the verdict; real people's changeable personal details answer "unknown", never "no".
- **UI:** the question list stays on the newest question on every render.
- No `firestore.rules`, `storage.rules` or data-model change beyond the game's own `twentyOne` field (backfilled on load).

## Prior Production state (replaced)
- **Build identifier:** `0.9.5.5-74cdbcdd`
- **Deploy ID:** `6b1479a9eef02aac994969af` (context `production`, published 2026-12-05T20:53:20Z)
- **Snapshot saved in this directory:** `production-index-before-promotion.html` (fetched immediately before; `build-version` read `0.9.5.5-74cdbcdd`).

## New Production state
- **Build identifier:** `0.9.6-dbbed853`
- **Deploy ID:** `6b1d9bfda4ee14689cf27a44` (context `production`, state `ready`)
- **Deployed:** 2026-12-12T19:10:06Z — `netlify deploy --dir dist --prod --no-build`, **not rebuilt for the promotion**. Before the deploy `qa` and the local `dist/` were compared (11 of 11 identical).
- **Verified (fresh fetches of `https://familytripz.netlify.app`):** `build-version` reads `0.9.6-dbbed853`; all 11 files byte-identical to the local `dist/` (identical=11, different=0); `familytrips-game-content`, `familytrips-smart-import` and `familytrips-admin-delete-account` answer an unsigned POST with 401.

## Rollback command, if needed
```
npx netlify api restoreSiteDeploy --data '{"site_id":"72aed09d-86e4-48f9-901d-0f52f6c16078","deploy_id":"6b1479a9eef02aac994969af"}'
```
Then confirm via a fresh fetch of `https://familytripz.netlify.app/` that `build-version` reads `0.9.5.5-74cdbcdd` again. Restoring the deploy restores the previous functions with it (the three game operations go away; games saved with the `twentyOne` field stay in Firestore and are ignored by the old build). A service worker caches the shell: a device that already loaded this build may need one reload (or "unregister the service worker").

## Known, carried
- Not verified on a real device by the developer: the microphone, a second device. QA (PO) verified the microphone, the limit of 10 on a phone, offline and the participant mode in round 1 and 2.
- The AI answers come from a small model: a lesser-known person can still be answered wrongly (Poliker's contradictory answers were reported once and not reproduced in 21 live samples). Changeable personal details of real people answer "unknown" by design. The Noa Kirel change was verified by the developer on qa, not retested by QA.
- Expenses: category amounts are rounded one by one for display, so they can differ from the rounded total by 0.1 (closed by the PO as expected).
- The QA pane cannot show native confirm dialogs and once did not submit "יצירת פריט"; both are pane limits, not app defects as far as known.
