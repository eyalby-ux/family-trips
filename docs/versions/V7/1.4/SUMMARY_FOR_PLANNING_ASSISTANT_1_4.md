# 1.4 — summary for the planning assistant

## Current state (22 December 2026, evening)
- **On qa:** `1.4-c80ca54f`. **Production:** `1.3-0ffbe942`. **Not promoted, not merged into `version/V7`.** All 1.4 work is on branch `claude/1-4-qa-round1-fixes`, pushed.
- **Promotion deadline:** 2 January 2027; otherwise the Thailand trip stays on 1.3. The decision is the Product Owner's.
- **QA round 2, browser part: done.** Round 1 findings 1, 2 and 4 hold; 3 and 5 are as decided. Three new findings, all fixed and on qa:

| # | Severity (suggested) | Finding | Fix |
|---|---|---|---|
| 6 | Low | The home day was listed as "יום 1" in the history | `acc2ab9` |
| 7 | Medium | A Bingo photo was lost after leaving the challenge camera with Back | `f0456cc` |
| 8 | Low | Today suggested the Daily Challenge right above its own card | `c80ca54` |

- **Product Owner decisions, 22 December:**
  1. **No daylight condition** in the daily challenge: removed from the AI prompt, the safety line and the "ליד איפה?" note (`ed6f80c`). The other safety rules stay.
  2. **Today never suggests the Daily Challenge** as the free-day game. It stays the first tile in the games list.
- **Open before promotion** (numbers from `QA_PHONE_CHECKLIST_1_4.md`):
  - Phone: 3, 6, 10, 11, 14–18, 21 (full-screen video), 23, 27–29 with location refused, and findings 6–8.
  - Real days: 24 (set up on "QA חצות 22.12", check after midnight), 25. Quota: 26.
  - Records: 8 (Firebase), 30 (Netlify Blobs), and the airport label on the real Thailand flights.
- **For the master plan:** `docs/roadmap/MVP_DELIVERY_PLAN_CURRENT_STATE.md` on this branch stops at `V235` (1.3 kickoff) and has no 1.4 entry. It was left for the planning assistant, who owns its numbering. The lines above can be used for the entry.

Details: `QA_RESULTS_1_4_ROUND2_V1.md` and "QA round 2" in `IMPLEMENTATION_REPORT_1_4.md`.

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

**Open:** see "Current state" above; also the still-pending phone checks of 1.3 on Production.

Details: `IMPLEMENTATION_REPORT_1_4.md`.
