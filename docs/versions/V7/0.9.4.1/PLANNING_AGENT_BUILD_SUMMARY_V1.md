# Beta 0.9.4.1 ציר הזמן redesign (Phase A) — build summary for the Planning Agent

**Status: built and deployed to `qa`, awaiting real-phone QA. Not promoted.** Build `0.9.4.1-6c19cc2d` on the `qa` alias; Production still runs `0.9.4-5b5524bd`. Built from the kickoff `PROMPT_FOR_CLAUDE_CODE_0_9_4_1_TIMELINE_REDESIGN_KICKOFF_V1.md` and the spec `TIMELINE_REDESIGN_SPEC_V1.md`. Full detail: `IMPLEMENTATION_REPORT_V1.md`; QA instructions: `QA_BRIEF_V1.md` (same folder). Full gate (`npm run check`: syntax, the whole suite, production build) is green on this build.

## What shipped
UI only: no data, Firestore, rules or item-form change; no dependency on the 0.9.4 game.
- **Control:** טיול / שבוע / יום, plus חודש only for trips of 32 days or longer (week only for 8 days or longer, as before). טיול is the old "כל הטיול".
- **טיול:** a compact calendar of only the weeks the trip covers (up to 4 rows; a longer trip pages by month with the arrows), an icon chip per item in each day cell, stay bands (titled when 3 or more days wide), a today strip with flights / hotels / free-day counts, a next-up card, a legend, and a "לכל הטיול · N" row opening a sheet. The long ribbon list is removed.
- **שבוע:** a day × part-of-day matrix (בוקר, צהריים, ערב), "+N" when a slot holds more than one item, a stay header per stay, arrows disabled at the trip's ends, the swipe kept.
- **יום:** a strip of the week's days with a dot per item, the night card, a vertical timeline with done / next / upcoming states (the next one has the countdown and "ניווט" and "פרטים" buttons), "זמן פנוי" between events, and a "מחר" teaser.
- **Visual language:** seven categories (flight, hotel, activity, food, market, transport, free day), each with its own icon, colour and motion; motion plays only on hover or focus and for today and the next item, and stops with reduced motion.

## Decisions O1–O7 as built
O1 Phase A only (no `activityKind`, asserted by a test). O2 no travel time; free time only from a known end time to the next start, 20 minutes or more. O3 one collapsed row opening a sheet with the same rows. O4 band label = stay title (3 or more days wide only), week subtitle "N לינות". O5 the planning draft wording, built as written (listed in the report). O6 חודש reuses the same cells and bands. O7 transport = slate `#4A5A6A`, jeep path as a car, wave motion.

## Planning's colour correction
The generic activity colour is now **amber `#946200`** (tint `#94620026`). Measured: icon on its tint 4.27:1, white on it 5.24:1; nearest other category is food, at colour-blind-simulated distances of 43.4 (normal), 25.7 (protanopia), **12.0 (deuteranopia)** and 31.6 (tritanopia), against 1.6 for the old `#B4532F` under deuteranopia. The same checks run inside `tests/beta-0-9-4-1.mjs` (10 or more against every other category).

## Commits (on `version/V7`)
`feac12a` kickoff docs (first, as asked) · `f39a613` the redesign · `9ef9785` live fix and render tests · `6c19cc2` strip fix · `e67fbe8` report and QA brief. This summary comes after.

## One thing that went wrong, and what changed because of it
The first deployed build (`0.9.4.1-f39a6132`) threw `ReferenceError: phase is not defined` when the **יום** view opened: a half-applied rename. The source-pin tests passed, so it was found only by opening the view live on `qa`; `9ef9785` fixed it. Because of it, `tests/beta-0-9-4-1.mjs` (22 tests) now also **renders** the real view code (the `v5-app.js` block, run in a sandbox against a sample trip with a fixed clock) for all three views and the paged month. Worth knowing for later versions: this is the first test in the project that executes the view code rather than pinning its text.

## Where the build differs from the spec (for planning to accept or reject)
- Neutrals use the app's own warm tokens; the spec's green `#216B50` is used for today, the countdown badge and the "היום" button, because planning measured that contrast.
- Added previous / next **day** arrows in the day header (the mockup had no way to leave the current week).
- Free time is measured from the **end** of an entry, so events with no end time produce no gap row.
- The whole-trip grid shows up to **4** week rows (spec: 3 for one screen).
- Days outside the trip are blank in the calendar and not listed in the week view unless an item sits on them; week numbers count Sunday-first weeks from the week holding the trip start.
- חודש sits between טיול and שבוע; the activity icon stays the spec's mountain.
- Three older tests were updated because the code they pinned is gone (`beta-0-8-phase-3-1.mjs` wiring test rewritten, `KIND_COLOURS` assertion replaced; one arrow pin in `beta-0-8-phase-3.mjs`).

## What has not been verified (important)
- **Nobody has looked at it on a phone.** The developer's browser pane is too small to read a screenshot, so the layout was verified from measurements (no sideways scroll at 390 px in all four modes, 44 px targets, no clipped text apart from the intended stay-title ellipsis), not by eye. The motion, the colours side by side, the week matrix with long Hebrew titles and tap comfort are unseen. 360 px was not measured separately.
- **No mid-trip view on `qa` with real dates:** the QA trip ended on 1 Nov 2026. Those views were checked with the page clock set to 5 Oct 2026.
- **Trips of 1–7 and 8–31 days** were not opened live (only render-tested); the QA trip (32 days) was.
- Stay-band label contrast was taken from planning's measurement, not re-measured.

## What happens next
1. **QA on a real phone** per `QA_BRIEF_V1.md`, with trips of 1–7, 8–31 and 32+ days whose dates include today. Two things to watch: whether the trip view really is one glance, and whether **amber activity next to red food** reads as two categories (the pair planning flagged).
2. **The Product Owner confirms or corrects the O5 wording** during QA.
3. Promotion to Production only on the Product Owner's explicit instruction after QA.

## For the roadmap
Nothing blocks the 0.9.5 Expense Tracking kickoff, which the kickoff said to start only after 0.9.4.1 is committed (it is, in separate commits on top). Candidate follow-ups from this build, none requested: Phase B (`activityKind` for the finer icons), travel time between items (needs data that does not exist yet), the same category icons in the Trip Center lists, and a render-level test pattern for other screens.

## Housekeeping
The branch is 30 commits ahead of `origin/version/V7`, unpushed (`git push origin version/V7` from the Product Owner's machine). A `git stash` round-trip in this session rewrote five working files as CRLF; they were converted back to LF before any commit, so the diffs are clean. Untracked `.claude/` and `batch*.log` files in the repo root are not part of this work.
