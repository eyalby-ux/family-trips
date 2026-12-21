# 1.4 — summary for the planning assistant

**Build on qa:** `1.4-41d5a764` (code commit `41d5a76`). Not pushed, not on Production. Deadline for promotion: 2 January 2027.

**Done:** the Daily Challenge end to end — server (real Google places only, kind-of-place fallback, one per trip per day, quota refunded on failure, location never stored), Today card (trip in progress only), "ליד איפה?", offer, challenge page with Maps directions, photo and video, done screen with the winner animation, "האתגרים שביצענו" history, first tile in games, and the 1.3 look-back link. Full gate passes (22 new tests). Live-verified on a QA trip in Israel; trip dates restored.

**Added on owner request:** a home readiness task the day before the trip, an airport task on the first flight day (departure airport) and one on the last flight day, before the way back. No place and no Google call on those days; one AI call each.

**Decisions applied:** no on/off switch (owner decision; rollback = restore deploy `6b2828c18a6319c4cb52d807`); video cap 50 MB / about 60 s, no Storage-rule change.

**For the Product Owner:**
1. Phone checks are listed in `QA_PHONE_CHECKLIST_1_4.md` (camera, video, cellular wait, two phones, midnight, offline).
2. Nearby Search with opening hours is Google's Enterprise SKU: free for the first 1,000 requests a month, about $35 per 1,000 after. Family use stays far inside the free cap.
3. On iPhone Safari a video may upload over cellular (the browser cannot tell the connection type); Android Chrome waits for Wi-Fi.
4. Kickoff named the key `GOOGLE_PLACES_API_KEY`; the real name is `FAMILYTRIPS_GOOGLE_PLACES_API_KEY` (set, working).

**Open:** phone QA of 1.4; the still-pending phone checks of 1.3 on Production; say "push it" to push, and the promotion decision is yours.

Details: `IMPLEMENTATION_REPORT_1_4.md`.
