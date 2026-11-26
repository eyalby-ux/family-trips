# Beta 0.9.4.1 ציר הזמן redesign — final build summary for the Planning Agent

**Status: built, deployed to `qa`, two QA rounds done, one small round pending. Not promoted.** Final build **`0.9.4.1-3bfe2f83`** on the `qa` alias (commit `3bfe2f8`); Production still runs `0.9.4-5b5524bd`. This page **supersedes** `PLANNING_AGENT_BUILD_SUMMARY_V1.md` (written at build `0.9.4.1-6c19cc2d`, before the stay-bands change and the QA rounds) and the stay-band parts of `IMPLEMENTATION_REPORT_V1.md`, `QA_BRIEF_V1.md` and the spec; the changes are recorded in `ADDENDUM_STAYS_STRIP_V1.md` and below. Full gate (`npm run check`) is green on this build.

## Where it stands
- **QA round 1** (`3a81ac41`, real phone): items 1–7 passed; two change requests (P1, P3) and four findings (F1–F4).
- **QA round 2** (`e0329cea`): all eight checks passed, F1–F4 closed, swipe direction confirmed by the Product Owner; two small requests (P4, W1).
- **Final build** `3bfe2f83` has P4 and W1 only. **QA round 3** is a short check of those two plus a regression pass (`QA_ROUND3_BRIEF_V1.md`); it has not run yet.
- **Not promoted.** Promotion to Production needs the Product Owner's explicit instruction after round 3.

## What the final version is (UI only: no data, Firestore, rules or item-form change)
- **Control:** טיול / חודש (32+ day trips) / שבוע (8+ day trips) / יום. Header: the title and the trip dates only (no static "היום" button, no repeated trip name).
- **טיול:** a today strip with only the big line ("יום N מתוך M", or "הטיול מתחיל בעוד N ימים" / "הטיול מתחיל מחר", or "הטיול הסתיים") and three counts; the **"לינה" strip** (one proportional bar of the trip's nights: a segment per hotel, a grey segment for nights with none, dates and nights under it, a dot on tonight, a thin dashed lane per rental); a **calendar of only the trip's weeks**, days tinted in the colour of the hotel you sleep in, a category icon chip per item (three slots, "+N"), 58 px cells; a next-up card; a "לכל הטיול · N" row and sheet.
- **שבוע:** a day × (בוקר, צהריים, ערב) matrix with "+N", a stay header per hotel. **יום:** the week strip, the night card, a timeline with done / next / upcoming, free time after events with an end time, a "מחר" teaser. **חודש** reuses the calendar and pages by month.
- **Interactions added by QA and the Product Owner:** hotel segments and the rental lane open their item (P1); the **flights and hotels counts open מרכז הטיול** on that category (P4); month arrows stop at the trip's first and last month (F2); **swipe** in יום, שבוע, חודש and in טיול when the trip pages by month, with the **ticket carousel's motion** (the content follows the finger, slides on in 180 ms, snaps back in 160 ms, resists at the ends, reduced motion respected). **Dragging right goes forward** (reading direction, as in the tickets — the opposite of what QA first specified, confirmed by the Product Owner), and **only the activities move**; the day / week / month label stays and changes on release.
- **Colours:** seven categories with the spec's icons and motion; the generic activity colour is amber `#946200` (measured in the earlier summary and pinned by a test).

## Decisions of the Product Owner during the build (not in the spec)
1. **Option B for hotels** (2026-11-24): the per-week bands are replaced by the strip and the tinted days (they caused empty rows when stays overlapped). Chosen from two drawn proposals; the web search behind it found no trip-planner precedent, only general calendar practice (continuous bar named once, background shading takes no lane).
2. **Swipe like the tickets, in all period views**, direction as in the tickets, activities move, label stays.
3. **Removed:** the header "היום" button and the strip's "היום · {hotel} · עוד N ימים" line. This **drops the kickoff's draft O5 wording for the during-trip state** ("עוד יום אחד", "היום האחרון"); the before and after sentences stand as drafted.
4. **P4** (count chips open מרכז הטיול) and **W1** ("לינות" → "לינה").

## What changed against the earlier documents (planning should update its records)
- **Stay bands and their label rule** ("title only when 3+ days wide", acceptance criterion 2) no longer exist; the strip names every stay, clipped to its segment, and a very short segment shows no letter (dates only below a width, nothing below another).
- **The today strip** lost its small line; stat tiles for flights and hotels are now buttons.
- **A hotel's check-in and check-out have no chip** in the calendar (the tint and the strip say it); chips: three slots, 13 px.
- **Overlapping hotels:** in the strip the earlier stay keeps the shared nights (the QA trip has two such pairs on purpose; QA saw it).
- Earlier deviations still stand: neutrals follow the app's warm tokens with the spec's green for today and the countdown; day arrows added; free time from a known end time only; the whole-trip grid allows up to 4 week rows; חודש sits between טיול and שבוע.

## Tests and verification
- `tests/beta-0-9-4-1.mjs` now has **28 tests**: the pure logic (categories incl. a colour-blind distance check, trip weeks, parts of the day, week matrix, chips, durations, gaps, states, next entry, progress, stats, `stayStrip`, `swipeCursor`) **and renders of the real view code** (trip, week, day, month, paged trip) in a sandbox with a fixed clock. These render tests exist because the first deployed build crashed on opening יום, which source-text pins did not catch.
- Three older tests were updated because the code they pinned changed (`beta-0-8-phase-3-1.mjs`, `beta-0-8-phase-3.mjs`, `v5-correction.mjs`).
- **Live on `qa`:** swipes, arrows, tiles and the strip were exercised by the developer with simulated pointer drags and clicks in a desktop page (including the P4 tiles on the 14-day trip: 4 flights, 3 hotels, the free-days tile inert); the Product Owner and QA tried the swipe and the rest on a real phone in rounds 1 and 2.
- **Never seen by anyone:** the colours and motion side by side beyond what QA reported, and 360 px for the newest changes (QA ran it in round 1). QA did not record the device for the swipe check in round 2, and did not name the short Pai segment separately.

## Test data (in the Product Owner's account; also visible in the Production app)
Four trips "QA ציר זמן · 5 / 14 / 40 ימים" and "· ריק (עתידי)" were created with real dates including 24 Nov 2026 (details in `QA_TEST_TRIPS_SUMMARY_V1.md`). They age out (the 5-day trip ended 26 Nov, the 14-day ends 1 Dec, the 40-day 19 Dec); they can be deleted from Settings.

## Commits (on `version/V7`)
Spec and docs: `134c378`, `1e132b2`, kickoff `feac12a`. Build: `f39a613`, `9ef9785`, `6c19cc2`, **option B** `3a81ac4`, **QA round 1** `51c4ce1`, swipe `5aaaf31`, feedback `64bd0f0`, `9e306c6`, header/strip `e0329ce`, **QA round 2** `3bfe2f8`. Docs: reports and briefs `e67fbe8`, `9b612db`, `f60a662`, `d8e71a4`, `ac33289`, `3e2f290`, `6924cf7`. The branch is **44 commits ahead of `origin/version/V7` and unpushed** (`git push origin version/V7` from the Product Owner's machine); this summary adds one more when committed.

## For planning
1. **Nothing blocks the 0.9.5 Expense Tracking kickoff**; 0.9.4.1 is committed and its further changes, if any, are small.
2. **Promotion** waits for the Product Owner's word after QA round 3.
3. **Candidate follow-ups, none requested:** Phase B (`activityKind` for the finer icons — temple, elephant, boat, cooking, wellness), travel time between items (needs data that does not exist), the same category icons in the Trip Center lists, the strip showing overlapping hotels in their own lane if real trips need it, and letting the whole-trip טיול view switch period on swipe if the Product Owner wants it (it has nothing to swipe to today).
4. **Process notes:** the render-test pattern is reusable for other screens; stale `.git` lock files did not recur in this version; Windows line endings were normalised to LF before every commit.
