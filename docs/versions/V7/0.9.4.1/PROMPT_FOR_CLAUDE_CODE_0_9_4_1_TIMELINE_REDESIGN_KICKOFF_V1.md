# Kickoff — Beta 0.9.4.1: ציר הזמן redesign, Phase A

This is an authorized kickoff. Build **Phase A** of your own design spec,
`docs/versions/V7/0.9.4.1/TIMELINE_REDESIGN_SPEC_V1.md` (commit `134c378`), with the design source in
`mockup/` next to it. The spec is the source for what to build; this prompt only records what the Product
Owner decided on 2026-11-23 about its open points O1–O7, plus one colour correction from the planning
side's check of the spec's colours.

## 0. Before starting

- Copy this prompt into `docs/versions/V7/0.9.4.1/` and commit it, documentation only, before any code.
- Repository state, as checked: `version/V7` at `1e132b2` (your spec `134c378` and summary `1e132b2` on top
  of `aacc06f`). `origin/version/V7` is still at `f1faa4c`; the Product Owner pushes from his own machine,
  which is not part of this task. Production runs `0.9.4-5b5524bd`.
- **Order:** `0.9.4.1` comes first. The `0.9.5` Expense Tracking kickoff
  (`PROMPT_FOR_CLAUDE_CODE_0_9_5_EXPENSE_TRACKING_PHASE_1_KICKOFF_V1.md`) is sent separately and says the
  same: start it only after `0.9.4.1` is committed, in separate commits on top.
- Checked against the source: every function, constant and file your spec names exists where it says
  (`timeline()`, `timelineCalendar()`, `tlRibbon()`, `tlDayView()`, `TL_MODES`, and in
  `src/timeline-view.js` `dayEntries`, `weekBands`, `stayList`, `nightStay`, `ribbonRange`, `shiftTimeline`,
  `timeText`, `monthWeeks`, `STAY_HUES`, `KIND_COLOURS`; `upNextItem` and `availableTimelineModes` are in
  `src/operational-data.js`, `relativeTimeLabel` in `src/v5-app.js`). `KIND_COLOURS` is used in one place
  only, the timeline legend, so replacing it with your `CATEGORY` table touches no other screen.

## 1. Decisions on O1–O7 (Product Owner, 2026-11-23)

All seven of your recommendations are accepted:

- **O1:** Phase A only. No `activityKind`, no change to the item form. Phase B is its own later version, not
  scheduled yet.
- **O2:** no travel time. Show free-time gaps only, and only when both neighbouring times exist (spec §7,
  criterion 5).
- **O3:** the "לכל הטיול" items become one collapsed row under the calendar in the trip view,
  "לכל הטיול · N", opening a sheet with the same rows the group shows today.
- **O4:** stay bands are labelled with the stay title (clipped, shown only when the band is 3 or more days
  wide); the week subtitle reads "N לינות".
- **O5:** the today-strip copy before and after the trip, as a draft for the Product Owner to confirm during
  QA:
  - before the trip: "הטיול מתחיל בעוד N ימים", and "הטיול מתחיל מחר" when N is 1;
  - after the trip: "הטיול הסתיים";
  - during the trip, use the singular where it applies ("עוד יום אחד"), and "היום האחרון" on the last day.
  The stat tiles keep showing the whole trip's counts before and after it. List any other copy you write in
  your report.
- **O6:** the 32-day-and-longer "חודש" mode reuses the same day cells and bands.
- **O7:** transport (`car`) uses slate `#4A5A6A`, your jeep path as a car icon, and the wave animation. When
  Phase B comes, the jeep path will belong to the adventure kind, so the car will need its own path then;
  nothing to do now.

## 2. Colour check and one correction

The planning side measured the spec's colours (WCAG relative luminance):

- White band labels on every `STAY_HUES` colour and on the mockup's band colours: 4.75 to 5.99. All pass
  4.5:1.
- Each category icon on its own tint: 3.44 (wellness) to 5.87. All pass 3:1 for graphics. Ink text
  (`#123F42`) on every tint: 9.5 or more.
- **The one problem:** the generic activity colour `#B4532F` and food `#C23B33` are nearly the same colour
  (contrast ratio 1.06 between them, same red-orange family). Activities are the most common item, so in
  Phase A activity and restaurant chips will often sit side by side in one day cell and read as the same
  category.

**Change the generic activity colour** to a hue clearly different from every other Phase A category
(flight blue, hotel violet, food red, market magenta, transport slate, free grey). The amber family is a
good first candidate, since Phase A doesn't use it otherwise. Keep its icon at 3:1 or more on its tint, check
it with a colour-blindness simulation next to food and market, and report the hex values and the measured
ratios. The spec's own contrast check (§4.2) still applies to the final stay hues.

## 3. Build, test, deploy

Everything else is as your spec says: scope (§2, §6), the three views (§3), the visual language and
animation rules (§4), the category mapping for Phase A (§5), the tests in `tests/beta-0-9-4-1.mjs` (§6) and
the nine acceptance criteria (§7). UI only: no data, Firestore or rules change.

Run the full gate (`npm run check`, the full test suite, the production build) and deploy to the fixed `qa`
alias as **`0.9.4.1-<build-hash>`**. **Do not promote to Production.** The Product Owner will test it on a
real phone with trips of 1–7, 8–31 and 32 or more days, as your summary suggests. Put the implementation
report and the QA brief in `docs/versions/V7/0.9.4.1/`, following `0.9.4`'s layout.

## 4. Report back

- Commits (hashes and messages) and the build identifier.
- The generic activity colour you chose, with its measured values (section 2).
- The final copy for every new text, including O5's.
- How each of the nine acceptance criteria was checked, and anything you could not check without a real
  phone.
- Anything in the spec that turned out not to fit the code once you built it.
