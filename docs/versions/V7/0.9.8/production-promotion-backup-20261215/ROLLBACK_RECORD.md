# Production promotion rollback record — Beta `0.9.8` (המתחזה, The Imposter)

**Date:** 2026-12-15
**Action:** Promoting build `0.9.8-4d8efe13` to Production on the Product Owner's explicit instruction ("promote 0.9.8 to production"). Source: `version/V7` at `4d8efe1` (code; everything up to `1f34f9b` is pushed, the commits after `4d8efe1` are docs only). QA round 1 results: `QA_RESULTS_0_9_8_ROUND1_V2.md`.

## What this release contains
- **המתחזה** (`game-imposter`): a new built-in game for 3 or more players on one phone. One imposter per game, at random; the word screen and the imposter's hint screen are one template; speaking order drawn by the app and the same every lap; laps 1–10 or "בלי הגבלה" (default 3); straight to the reveal after the last word or earlier; "הצצה למילה שלי"; no vote and no score; "ניצחון למשפחה!" / "ניצחון למתחזה!" with the shared celebration; "משחק נוסף".
- **Hidden word list** built from the trip by a new server operation `generate_imposter_pairs` (`netlify/functions/game-content.mjs` + `_shared/imposter-pairs.mjs`): one call of the shared 10 AI actions per day, refused without a destination before the quota is spent. About 20 pairs per list, at most 24, recent 120 words kept out of the next list. The list is shown only as "N מתוך M נשארו"; a used-up list shows "המילים נגמרו". Works offline from the saved list.
- **Minimal word round** (PO design): only the lap, the current player and the next player; no order list; the order rule is a line in "איך משחקים". Verified at 375×667 with no scroll.
- No `firestore.rules` or `storage.rules` change; data addition: the `imposter` field on the game record (backfilled and normalized on load).

## Prior Production state (replaced)
- **Build identifier:** `0.9.7-27769bd3`
- **Deploy ID:** `6b1f13ebd95a0e5ff314cd8d` (context `production`, state `ready`, published 2026-12-13T21:54:03Z; confirmed with `getSite` just before the deploy)

## New Production state
- **Build identifier:** `0.9.8-4d8efe13`
- **Deploy ID:** `6b218aea2995da05720a60bd` (context `production`, state `ready`, published 2026-12-15T18:46:19Z)
- **Deployed:** `netlify deploy --dir dist --prod --no-build`, **not rebuilt for the promotion**. Before the deploy `qa` and the local `dist/` were compared (11 of 11 identical, build `0.9.8-4d8efe13`).
- **Verified (fresh fetches of `https://familytripz.netlify.app`):** `build-version` reads `0.9.8-4d8efe13`; all 11 files byte-identical to the local `dist/`; `familytrips-game-content`, `familytrips-smart-import` and `familytrips-admin-delete-account` answer an unsigned POST with 401.

## Rollback command, if needed
```
npx netlify api restoreSiteDeploy --data '{"site_id":"72aed09d-86e4-48f9-901d-0f52f6c16078","deploy_id":"6b1f13ebd95a0e5ff314cd8d"}'
```
Then confirm via a fresh fetch of `https://familytripz.netlify.app/` that `build-version` reads `0.9.7-27769bd3` again. Restoring the deploy restores the previous functions with it (the `generate_imposter_pairs` operation goes away; the `imposter` field saved on game records stays in Firestore and is ignored by the old build; the old build does not list the game, but a game record that already exists is harmless). A service worker caches the shell: a device that already loaded this build may need one reload (or a cleared site) to return to the old one.

## Known, carried
- Not tested by QA: C3 (the same game on a second device / Editor) and D4 (offline start from a saved list on a real device). Both are covered by unit tests; D4 was also simulated in the browser pane by the developer. D2 (no earlier words in a new list) is PARTIAL, accepted by the PO: 15 of 20 words of one new list were read, none repeated; the server also filters the recent words.
- The pairs are hidden in the UI, not encrypted: they are plain data on the game record in Firestore.
- "ואחר כך:" is gender-neutral (the design said "אחריו"); with "בלי הגבלה" the first-page line about the last word does not strictly apply.
- Very fast programmatic taps (60 ms apart) lost steps in the word round in one developer test; at human pace it is exact. The same sync pattern exists in the other turn games.
- The words come from a small AI model and can be uneven; a list can be rebuilt (one of the 10 daily actions).
