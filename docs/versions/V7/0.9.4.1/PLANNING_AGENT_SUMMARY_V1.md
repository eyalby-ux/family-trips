# Beta 0.9.4.1 ציר הזמן redesign — summary for the Planning Agent

**Status: designed and documented, not built.** No code was changed, nothing was deployed to `qa` or Production (Production still runs `0.9.4-5b5524bd`). Deliverable: a design spec and the design source, committed as `134c378` on `version/V7`. Full detail: `TIMELINE_REDESIGN_SPEC_V1.md` (same folder). Visual source: `mockup/` and the live canvas https://claude.ai/artifact/DTSxSBmuTADtWLLdrGT1LQ (private to the Product Owner until shared).

## What the Product Owner asked for
Re-think the ציר הזמן page so a day, a week or the whole trip can be reviewed at a short glance, easy to navigate, clean and attractive. Then, during the design: each activity gets its own icon and animation, colours make items easy to tell apart, and the trip-level view must look like today's "כל הטיול" month calendar (stay bands and dots) at the top, **without long scrolling**. The Product Owner approved the week and day views as drawn.

## What was designed
Three phone screens (390 px), one sample Thailand trip. The control becomes **טיול / שבוע / יום** (חודש stays only for trips of 32 days or more, as today).
- **טיול:** a compact calendar of only the weeks the trip covers, stay bands under each week (rounded only at the real start and end), an icon chip per item in each day cell, a today strip ("יום 3 מתוך 14" with flights, hotels and free-day counts), and a next-up card. It replaces the long ribbon list, so a 14-day trip fits about one screen.
- **שבוע:** one row per day and three parts of the day (morning, noon, evening); each cell shows the category icon, time and a short title, with "+N" when a slot holds more.
- **יום:** a 7-day strip with a dot per item, the night card, and a vertical timeline with done, next (countdown, "ניווט", "פרטים") and upcoming states, free-time gaps, and a tomorrow teaser.
- **Visual language:** ten categories, each with its own icon, colour and tint; animation (plane drifts, boat bobs, food icons pop, and so on) that moves only on hover or focus and on today and the next item, and is off for reduced motion; colour is always backed by an icon and a legend.

## Scope and size
UI only, in `src/timeline-view.js` (pure logic, unit-tested), `src/v5-app.js` (`timeline()`, `timelineCalendar()`, `tlRibbon()`, `tlDayView()`) and `src/styles.css`. **No data change, no Firestore change, no dependency on the 0.9.4 game.** Existing behaviour that must survive: the `route('timeline')` reset, the week swipe, the arrows, the "לכל הטיול" items, the "מחוץ לטווח" handling. The spec lists new tests (`tests/beta-0-9-4-1.mjs`) and nine acceptance criteria.

## The one structural choice: two phases for the icons
The mockup's fine icons (temple, elephant, boat, cooking class, massage, jeep) need to know what an activity is, and the app has only the types `flight`, `hotel`, `car`, `activity`, `restaurant`, `shoppingPlace`.
- **Phase A (the proposed 0.9.4.1):** layout, colours and icons by existing item type, stay bands, animation. No new data.
- **Phase B (a following small version):** an optional `activityKind` field on activities (a chip picker in the item form). Optional means no backfill and no rule change; old items keep the generic chip.
Recommendation: ship Phase A first.

## Decisions needed from planning and the Product Owner
| Id | Question | Recommendation |
|---|---|---|
| O1 | Add `activityKind` (Phase B) now or after Phase A | After, as its own small version |
| O2 | Travel time between items is not in the data | Drop it; show only "זמן פנוי" |
| O3 | The "לכל הטיול" items are not in the mockup | A one-line collapsed row under the calendar |
| O4 | The mockup labels bands by city; the app only knows stays (hotel titles) | Label with the stay title; the week subtitle says "N לינות" |
| O5 | Copy for before and after the trip in the today strip | To be written; the spec marks it |
| O6 | The 32-day-plus "חודש" mode was not drawn | Reuse the same cell and band markup |
| O7 | Transport (`car`) colour and icon are proposed, not drawn | Accept the proposed slate `#4A5A6A` with a car icon |

## Honest limits of this deliverable
- All mockup content (cities, hotel names, times, "in 40 minutes") is sample data.
- The category colours were chosen by eye; **text contrast on the stay bands and the colour distinction were not measured**. The spec makes a contrast check part of the work.
- The design was not tested with real trips, long Hebrew titles, trips longer than three weeks, or on a real phone; the spec says how those cases should behave.
- The Product Owner's link to the canvas is private; the same source is in the repo.

## For the roadmap
0.9.4.1 can be scheduled as a UI-only version after any pending work, with a QA round on a real phone using trips of 1–7, 8–31 and 32 or more days. Candidate follow-ups from this design, none requested: Phase B `activityKind`, travel time between items, and applying the same category icons to the Trip Center lists.

## Housekeeping
About 24 commits on `version/V7` are not pushed (`git push origin version/V7` from the Product Owner's machine). Untracked `.claude/` and `batch*.log` files in the repo root are not part of this work.
