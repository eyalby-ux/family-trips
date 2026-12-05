# Production promotion rollback record — Beta `0.9.5.5`, the Smart Import hotel-voucher fix (build `0.9.5.5-74cdbcdd`)

**Date:** 2026-12-05 (the fourth promotion of the day: `0.9.5.4`, `0.9.5.5`, the spacing fix, now this fix; the backup folder carries the suffix `d`)
**Action:** Promoting build `0.9.5.5-74cdbcdd` to Production on the Product Owner's explicit instruction ("promote it to production"). It is `0.9.5.5-2b92fceb` plus **one commit, `74cdbcd`**: the Medium finding of QA round 1 of `0.9.5.5` (a real Chatrium agency voucher, "Booked and Payable by Island Haven Co., Ltd.", whose only amount is "3rd child payment directly at the hotel 1,000 THB", was read as the booking price). The fix has two layers: **(1) the hotel prompt** in the Smart Import function (`netlify/functions/_shared/smart-import-schema.mjs`) never accepts as the price an amount paid separately at the hotel or on arrival (a child or extra-bed charge, a meal supplement, a city or tourism tax, a resort fee, a deposit), says that an agency voucher usually shows no price, and sends such an extra to the notes under its own key; **(2) a safety net in the hotel adapter** (`isOnSiteOrPartialAmount()` in `src/smart-import-adapter.js`) that keeps any such amount out of the price whatever the model returns, and drops its currency. No version bump, no data-model or rules change.
**Acceptance:** the voucher was re-imported by QA on `qa` `0.9.5.5-74cdbcdd` and **PASSED**: "מחיר" empty; the child fee in the notes ("On-site child payment: …payable directly at the hotel", breakfast listed separately); the currency stays at the home default; booking number 559506702 and the dates 23–26 Jan 2027 filled. The developer's full gate was green (13 tests in `tests/beta-0-9-5-5.mjs`, with the voucher's facts as a fixture, real totals still read, the prompt's wording pinned).

## Prior Production state (replaced)
- **Build identifier:** `0.9.5.5-2b92fceb`
- **Deploy ID:** `6b147682964d0a6fae6a2aa4` (context `production`, published 2026-12-05T20:39:42Z)
- **Confirmed via:** a fresh fetch of `https://familytripz.netlify.app/` immediately before the promotion (`build-version` read `0.9.5.5-2b92fceb`).
- **Snapshot saved in this directory:** `production-index-before-promotion.html`.

## New Production state
- **Build identifier:** `0.9.5.5-74cdbcdd` (built from commit `74cdbcd`)
- **Deploy ID:** `6b1479a9eef02aac994969af` (context `production`, state `ready`)
- **Deployed:** 2026-12-05T20:53:20Z (published) — `netlify deploy --dir dist --prod --no-build`, run by the Development Agent. **Not rebuilt for the promotion.** The deploy uploaded one function (`smart-import`, the one that changed).
- **Verified (fresh cache-bypassed fetches of `https://familytripz.netlify.app`):** `build-version` reads `0.9.5.5-74cdbcdd`; all 11 files of `dist/` return HTTP 200 and are byte-identical to the local `dist/` (identical=11, different=0); the three functions answer an unsigned POST with 401. Before the deploy, `qa` and the local `dist/` were compared the same way (11 of 11 identical).

## Backend and data
No `firestore.rules`, `storage.rules` or data-model change. **The Smart Import function changed** (the hotel prompt) and went live with this deploy; nothing stored is affected, only how a hotel document is read from now on.

## Rollback command, if needed
```
npx netlify api restoreSiteDeploy --data '{"site_id":"72aed09d-86e4-48f9-901d-0f52f6c16078","deploy_id":"6b147682964d0a6fae6a2aa4"}'
```
Then confirm via a fresh fetch of `https://familytripz.netlify.app/` that `build-version` reads `0.9.5.5-2b92fceb` again. Restoring the deploy restores the previous Smart Import function (and its hotel prompt) with it. A service worker caches the shell: a device that already loaded this build may need one reload (or "unregister the service worker").

## Known, carried
Smart Import reads a hotel's price only as well as the model reads the document: a document that shows several totals, or only a per-night rate, can still be misread, so the "מחיר" on the review screen is to be checked before approving (it is editable). The flight and insurance prompts were not touched by this fix and were exercised by QA only on the real documents listed in the `0.9.5.5` record. A multi-leg flight total sits on the first leg only; there is no automatic duplicate check between a priced item and a linked expense; the third tile of Today's quick-access grid is taller when its title wraps.
