# Production promotion rollback record — Beta `0.9.5.5` (Expense Tracking Phase 2: a price on every item type)

**Date:** 2026-12-05 (a second promotion the same day as `0.9.5.4`; the backup folder carries the suffix `b`)
**Action:** Promoting Beta `0.9.5.5` (build `0.9.5.5-a5b002a9`) to Production on the Product Owner's explicit instruction ("promote to production"), given after QA round 1 of `0.9.5.5` was closed. The build was promoted **as it was on `qa`**: the Medium finding below was logged, not fixed. Content: a price on every item type (Flight, Hotel, Insurance, Restaurant, Activity join Transport), all counting in עלות הטיול; an optional "מי שילם" on a price (with a payer the price counts in that person's "שולם" and in the balances like an expense, without one it stays under "ללא משלם"); a hotel's price as the stay total with the nightly line "≈ … ללילה"; **Smart Import reading the price from hotel, flight and insurance bookings** (the booking total, for a multi-leg flight on the first leg only; the insurance premium, never the coverage amount) and the review screen showing and saving the price for all six types.
**Acceptance:** QA round 1 of `0.9.5.5` (`QA_RESULTS_0_9_5_5_ROUND1_V1.md`, closed by the Product Owner 2026-12-05): the price fields, the optional payer, the hotel stay total, the insurance premium vs coverage (a real policy read ₪129, not the $5,000,000 sum insured), a phone check and the flight booking all PASS. **One finding, Medium, not fixed:** on a real hotel voucher (Chatrium) the form read a hotel-paid child fee (THB 1,000, "payable directly at the hotel") as the booking price; it is logged in `QA_SUGGESTIONS_LOG_V1.md`. The review screen shows the price before anything is saved, so a wrong reading can be corrected there. The developer's full gate was green on this build.

## Prior Production state (replaced)
- **Build identifier:** `0.9.5.4-ab73044d`
- **Deploy ID:** `6b13cd8bd7e0d8e848be4e77` (context `production`, published 2026-12-05T08:38:47Z)
- **Confirmed via:** a fresh fetch of `https://familytripz.netlify.app/` immediately before the promotion (`build-version` read `0.9.5.4-ab73044d`) and the deploy list.
- **Snapshot saved in this directory:** `production-index-before-promotion.html`.

## New Production state
- **Build identifier:** `0.9.5.5-a5b002a9` (built from commit `a5b002a`; only documentation commits since)
- **Deploy ID:** `6b14742ace11998b07bb98ef` (context `production`, state `ready`)
- **Deployed:** 2026-12-05T20:29:48Z (published) — `netlify deploy --dir dist --prod --no-build`, run by the Development Agent. **Not rebuilt for the promotion.**
- **Verified (fresh cache-bypassed fetches of `https://familytripz.netlify.app`):** `build-version` reads `0.9.5.5-a5b002a9`; all 11 files of `dist/` return HTTP 200 and are byte-identical to the local `dist/` (identical=11, different=0); the three functions answer an unsigned POST with 401. Before the deploy, `qa` and the local `dist/` were compared the same way (11 of 11 identical, build `0.9.5.5-a5b002a9`). The deploy uploaded **one function** (`smart-import`, the changed one; the other two were already on the CDN).

## Backend and data
No `firestore.rules` or `storage.rules` change and no data-model change (the price and its payers live in an item's existing `details`: `details.amount`, `details.currency`, `details.paidBy`). **The Smart Import function changed** (its schema and the hotel, flight and insurance prompts ask for the price): it went live with this deploy. Older apps ignore `details.paidBy`; an item priced by this version still shows its price in `0.9.5.4` only for Activity and Transport (the older price rows), and its cost is not counted there for the other types.

## Rollback command, if needed
```
npx netlify api restoreSiteDeploy --data '{"site_id":"72aed09d-86e4-48f9-901d-0f52f6c16078","deploy_id":"6b13cd8bd7e0d8e848be4e77"}'
```
Then confirm via a fresh fetch of `https://familytripz.netlify.app/` that `build-version` reads `0.9.5.4-ab73044d` again. Restoring the deploy restores the **previous Smart Import function** with it (the function is part of the deploy). A service worker caches the shell: a device that already loaded `0.9.5.5` may need one reload (or "unregister the service worker") to show the older build.

## Known, carried
The hotel-voucher misread (Medium, above): Smart Import can read an amount payable at the hotel (a child fee, a city tax, an extra) as the booking price; check the "מחיר" on the review screen of every imported hotel, flight and insurance document. The model's reading of other real documents has been exercised only by the QA imports listed above. A multi-leg flight booking carries its total on the first leg only. Existing items are not migrated; a hotel cost already logged as an expense stays an expense, and a hotel price typed later shows beside it (no automatic duplicate check, decided). Nobody is paid and no payment service is connected (as in `0.9.5.4`).
