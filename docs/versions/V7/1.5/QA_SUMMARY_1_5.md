# 1.5 — trip summary video: handoff to QA (2026-12-25)

## Where it is
- qa: https://qa--familytripz.netlify.app, build `1.5-76714d32`, deploy `6b2e39b66b00c2312db88905`.
- Code: `version/V7` on GitHub.
- Production: `1.4.2-3c600c22`, deploy `6b2e35c1deb0f636c002775c`.
- **Deadline: 1.5 goes to Production only if QA is clean by 4 January 2027.** Only the Product Owner promotes. Otherwise the trip runs on 1.4.2.
- Rollback after a promotion: restore the 1.4.2 deploy above (this replaces the 1.4 rollback written in the older documents).

## What changed
- New in 1.5: the "יוצרים סרטון מהטיול" card and screen on an ended trip with at least 5 photos or videos from Bingo and the Daily Challenge; automatic selection; 30 or 60 seconds; sentence cards; optional music.
- Also in this build: everything on Production (1.4.1 Today before the trip, 1.4.2 flight check-in).

## Read
In this folder: `IMPLEMENTATION_REPORT_1_5.md`, `QA_PHONE_CHECKLIST_1_5.md`, `QA_TEST_TRIP_1_5.md`, `SPIKE_REPORT_1_5.md`, `FAMILY_TRIPS_SUMMARY_VIDEO_SCOPE_V1.md`, the kickoff prompt.
The report and checklist name the older build `1.5-ae19e0e`; test `1.5-76714d32`.

## Test data and rules
- Trip "QA סרטון סיכום" (16–25 December 2026) counts as ended from 26 December. Development later added four per-person packing items and a test flight on 16 December to it.
- QA trips only; never "תאילנד 2027" or "אתונה - יולי 2027". qa and Production share the same data.

## Checked
- `npm run check` exit 0 on this code, including `tests/release-1-5.mjs`.
- 12 compared qa files identical to the build; the three functions answer 401 unsigned.
- The live video run (30 s and 60 s, desktop browser) was on `1.5-ae19e0e`, not on this build.

## Not checked
- This build in a browser.
- Anything on a phone: build time, memory, Hebrew, share sheet, Instagram, saving to the gallery.
- An undecodable iPhone video, and a place name from a plan item (unit tests only).
- How the music sounds; Apple Cider opens quietly for about 20 seconds.
- Offline, the reload prompt after a failed load, the mobile-data warning, the MediaRecorder fallback.
- The service worker fails to register in the desktop pane; check offline opening on a phone.

## Update: QA round 1, finding 1 (video length), approved by the Product Owner
- **Test this build:** `1.5-093be2e6`, deploy `6b2e49cb1abf72e110d1390a` (commit `093be2e`).
- Rule: a challenge clip is 3 s and shortens to no less than 2 s; a photo is 1 to 2.5 s. If the shots do not fit at their shortest, fewer are chosen (the preview shows the ones that go in), keeping room for the sentence cards. Cards are limited to 3 (30 s) or 6 (60 s); ones added by hand come first and can replace a chosen one.
- On a long trip some days can be left out of the video. This replaces "at least one per day" in check 3 for such trips.
- Checked: `npm run check` exit 0 with a new test (10, 14 and 20 days with a video every day, both lengths); 12 of 12 qa files identical; functions 401; one live 30 s build on "QA סרטון סיכום": 12 shots, 1 card, 30.2 s.
- Not checked: a long trip in the browser, the 60 s build on this code, anything on a phone.
- Findings 2 and 3 are not approved and are unchanged.

## Update: QA finding 5 (names option), approved by the Product Owner
- **Test this build:** `1.5-49c48a70`, deploy `6b2f695b3e4e7648c7059b56` (commit `49c48a7`).
- "להציג שמות" moved up to "מה נכנס", under the sentences. It is still off each time the screen opens.
- With names on, the preview starts with "שמות מוצגים בסרטון". With names off, nothing is added.
- Changed: `src/summary-video-screen.js`, `tests/release-1-5.mjs`.
- Checked: `npm run check` exit 0; 16 of 16 qa files identical; functions 401; on qa in the desktop pane, the box position and the preview with names on and off.
- Not checked: a video build on this code, anything on a phone.
- Findings 2, 3 and 4 are unchanged.
