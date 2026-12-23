# 1.4 — summary for the planning assistant

## Current state (23 December 2026): 1.4 is on Production
- **Production:** `1.4-6552d8c4` (deploy `6b2aead16b3705745aa902cd`), promoted 23 December on the Product Owner's "promote 1.4 to production", ten days before the 2 January deadline. It is the exact build QA tested; nothing was rebuilt.
- **Checked after promotion:** 12 of 12 served files identical to the tested build; the three functions answer 401 unsigned. Not checked: a signed-in session or a phone on the Production address.
- **Rollback:** restore the 1.3 deploy `6b2828c18a6319c4cb52d807` (Netlify → Deploys → Publish deploy). No on/off switch.
- **Code:** `version/V7` is at `39fb238` on GitHub and contains all 1.4 work.
- **QA:** complete. Findings 1-15 are closed or decided, including the real midnight check (`QA_RESULTS_1_4_ROUND5_V1.md`).

## What 1.4 added after the first build
- Fixes 6-8 (history day number, lost Bingo photo, Today suggesting the challenge twice).
- Fixes 9-15: sign-out and account change in another tab, Maps links by place name, quota wording without a number, save baseline and create screen across trip switches, a late challenge answer after a trip switch, sign-in kept only in IndexedDB.
- Product Owner decisions: no daylight condition; Today never suggests the Daily Challenge as the free-day game; no on/off switch; video cap 50 MB / about 60 s.

## Open for planning
- **Thailand 2027 (7-26 January):** challenge days are 6 January (home), 7 January (airport TLV), 26 January (airport BKK). First use on Production is 6 January.
- **Phones:** reload or reopen the app once before the trip so each family phone has 1.4; About shows the build.
- **Optional checks not run:** a mall place in the Google Maps phone app; reaching the real daily AI limit; a different account in a second tab.
- **Known limit:** a tab started offline does not notice a sign-out elsewhere until reloaded.
- **Deferred as before:** CSP enforcement, prompt-injection hardening, Storage limits (Part A #8). Phone checks of 1.3 that were still pending were not tracked here.
- **Master plan:** `docs/roadmap/MVP_DELIVERY_PLAN_CURRENT_STATE.md` has no 1.4 entry (stops at `V235`); it was left to the planning assistant, who owns its numbering.

## Earlier history

**QA round 1 fixes (22 December):** built as `1.4-ea49ac7c` (commit `ea49ac7`, branch `claude/1-4-qa-round1-fixes`). Replaced on qa the same day by the round 2 fixes. Findings 1, 2 and 4 fixed in code, 3 and 5 in the docs. The three record checks (items 8 and 30, the Thailand airport label) still need someone with Firebase access. Details: "QA round 1" in `IMPLEMENTATION_REPORT_1_4.md`.
**QA round 1 build:** `1.4-c15f1b55` (code commit `c15f1b5`). Deadline for promotion: 2 January 2027.

**Done:** the Daily Challenge end to end — server (real Google places only, kind-of-place fallback, one per trip per day, quota refunded on failure, location never stored), Today card (trip in progress only), "ליד איפה?", offer, challenge page with Maps directions, photo and video, done screen with the winner animation, "האתגרים שביצענו" history, first tile in games, and the 1.3 look-back link. Full gate passes (22 new tests). Live-verified on a QA trip in Israel; trip dates restored.

**Added on owner request:** a home readiness task the day before the trip, an airport task on the first flight day (departure airport) and one on the last flight day, before the way back. No place and no Google call on those days; one AI call each.

**Decisions applied:** no on/off switch (owner decision; rollback = restore deploy `6b2828c18a6319c4cb52d807`); video cap 50 MB / about 60 s, no Storage-rule change.

**For the Product Owner:**
1. Phone checks are listed in `QA_PHONE_CHECKLIST_1_4.md` (camera, video, cellular wait, two phones, midnight, offline).
2. Nearby Search with opening hours is Google's Enterprise SKU: free for the first 1,000 requests a month, about $35 per 1,000 after. Family use stays far inside the free cap.
3. On iPhone Safari a video may upload over cellular (the browser cannot tell the connection type); Android Chrome waits for Wi-Fi.
4. Kickoff named the key `GOOGLE_PLACES_API_KEY`; the real name is `FAMILYTRIPS_GOOGLE_PLACES_API_KEY` (set, working).

**Open:** see "Open for planning" above.

Details: `IMPLEMENTATION_REPORT_1_4.md`.
