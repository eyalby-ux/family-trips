# Production promotion rollback record — Beta `0.9.7` (סיפור בהמשכים, Bingo boards, no sync strip online)

**Date:** 2026-12-13
**Action:** Promoting build `0.9.7-27769bd3` to Production on the Product Owner's explicit instruction ("promote 0.9.7 to production"). Source: `version/V7` at `27769bd` (code; pushed to origin, docs only after). QA rounds 1–4 closed on 2026-12-13; the last fix (celebration popup "מילה אחת") went in by PO decision without a further QA round, and was checked live by the developer.

## What this release contains
- **סיפור בהמשכים** (`game-road-story`): a story told in turns with trip words (one call of the shared 10 AI games per trip per UTC day, new operation `generate_story_words` in `netlify/functions/game-content.mjs` + `_shared/story-words.mjs`); choose who takes part; saved stories (folded list, rename with a pencil, share/copy, delete); fair turn order when players change mid-game; "מילה אחת" wording.
- **Bingo:** 48 things per place; "לוח חדש" saves the board and deals a new one; saved boards per participant (view only, delete, cap).
- **App-wide:** the "waiting to sync" strip is gone online (saving is silent; only the offline strip stays), so ticks and toggles no longer make the screen jump; the page keeps its height after a shopping / packing / task tick.
- No `firestore.rules`, `storage.rules` change; data additions: the `story` field on the game record and saved Bingo boards (both backfilled and cleaned on load).

## Prior Production state (replaced)
- **Build identifier:** `0.9.6-dbbed853`
- **Deploy ID:** `6b1d9bfda4ee14689cf27a44` (context `production`, state `ready`, published 2026-12-12T19:10:06Z; confirmed with `getDeploy` just before writing this record)

## New Production state
- **Build identifier:** `0.9.7-27769bd3`
- **Deploy ID:** `6b1f13ebd95a0e5ff314cd8d` (context `production`, state `ready`, published 2026-12-13T21:54:03Z)
- **Deployed:** `netlify deploy --dir dist --prod --no-build`, **not rebuilt for the promotion**. Before the deploy `qa` and the local `dist/` were compared (11 of 11 identical, build `0.9.7-27769bd3`).
- **Verified (fresh fetches of `https://familytripz.netlify.app`):** `build-version` reads `0.9.7-27769bd3`; all 11 files byte-identical to the local `dist/`; `familytrips-game-content`, `familytrips-smart-import` and `familytrips-admin-delete-account` answer an unsigned POST with 401.

## Rollback command, if needed
```
npx netlify api restoreSiteDeploy --data '{"site_id":"72aed09d-86e4-48f9-901d-0f52f6c16078","deploy_id":"6b1d9bfda4ee14689cf27a44"}'
```
Then confirm via a fresh fetch of `https://familytripz.netlify.app/` that `build-version` reads `0.9.6-dbbed853` again. Restoring the deploy restores the previous functions with it (the `generate_story_words` operation goes away; stories saved in the `story` field stay in Firestore and are ignored by the old build). A service worker caches the shell: a device that already loaded this build may need one reload (or a cleared site) to return to the old one.

## Known, carried
- Not tested by QA: A4b (no word returns in the same game; unit-tested, no 10+ turn live game), B1 (48 things per place) and B8 (cap of 10 saved boards) on a device, the Bingo flows beyond photos. Games-list label: left as it is by PO decision (the label stays inside each game).
- The saved-story loss reported once on QA Test Trip in round 1 was never reproduced; if a story goes missing in Production, note: offline or not, second device, any sync message, trip name.
- The word count in the QA story round-1 finding, the older QA data on the QA trips, and the AI word list quality (a small model) are unchanged and not release blockers.
