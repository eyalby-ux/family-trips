# Beta 0.9.4.1 — ציר הזמן redesign, Phase A — implementation report

**Build:** `0.9.4.1-6c19cc2d` on `qa` only (Production still runs `0.9.4-5b5524bd`; not promoted). Kickoff: `PROMPT_FOR_CLAUDE_CODE_0_9_4_1_TIMELINE_REDESIGN_KICKOFF_V1.md` (committed first, docs only, `feac12a`); spec: `TIMELINE_REDESIGN_SPEC_V1.md`. Full gate green (`npm run check`: syntax checks, the whole suite, production build). UI only: no data, Firestore, rules or item-form change.

## Commits (on `version/V7`)
| Commit | Message |
|---|---|
| `feac12a` | Docs: 0.9.4.1 timeline redesign kickoff (decisions O1-O7) |
| `f39a613` | 0.9.4.1: timeline redesign, Phase A (trip calendar with icon chips, week matrix, day timeline, category colours and motion) |
| `9ef9785` | 0.9.4.1: fix day-view render error found live; render tests for all three views; singular 'תוכנית אחת'; wider cells |
| `6c19cc2` | 0.9.4.1: the today strip keeps the days-left text visible (only the stay title is clipped) |

The first deployed build (`0.9.4.1-f39a6132`) had a real bug: opening the **יום** view threw `ReferenceError: phase is not defined` (a half-applied rename in `tlDayView`). It was found by opening the view live on `qa`, fixed in `9ef9785`, and the build was replaced. The source-pin tests did not catch it, which is why `tests/beta-0-9-4-1.mjs` now also **renders** the real view code (section "Tests").

## What was built
- **`src/timeline-view.js` (pure):** `CATEGORY` (replaces `KIND_COLOURS`; seven categories with colour, tint, icon path and motion class), `categoryOf`, `tripWeekRows`, `calendarRows`, `dayPart`, `weekMatrix`, `dayChips`, `durationText`, `entryMinutes`, `dayGaps`, `entryStates`, `nextEntry`, `tripProgress`, `isFreeDay`, `tripStats`. Everything existing (`dayEntries`, `weekBands`, `nightStay`, `ribbonRange`, `shiftTimeline`, `stayList`, `stayHue`, `ribbonRows`) is untouched.
- **`src/v5-app.js`:** the block from `TL_MODES` to `timeline()` is replaced: header with the trip line and the "היום" button, the control **טיול / חודש / שבוע / יום** (חודש still only for trips of 32 days or longer, week for 8 or longer), `tlStrip` (today strip and the three tiles), `timelineCalendar` (the trip calendar, also used by חודש), `tlNextCard`, `tlEntireRow` and `timelineEntireModal`, `tlWeekView` (the matrix), `tlDayView` (strip, night card, timeline, free time, tomorrow). New actions `timeline-today` and `timeline-entire`; `route()` closes the sheet. The ribbon list (`tlRibbon`) and its CSS are removed.
- **`src/styles.css`:** the `.tl-*` block rewritten; new `.wk-*` (week) and `.dy-*` (day) rules; the icon motion keyframes and the reduced-motion override.
- **Tests:** new `tests/beta-0-9-4-1.mjs` (22 tests, registered in `package.json`); `tests/beta-0-8-phase-3-1.mjs` (the old wiring test rewritten for the new views; `KIND_COLOURS` assertion replaced) and `tests/beta-0-8-phase-3.mjs` (the arrows pin now reads `tlArrow`). Version string `0.9.4.1` in `package.json`.

## Decisions O1–O7, as built
O1 Phase A only (no `activityKind`; a test asserts it appears nowhere). O2 no travel time; free time only, from a known **end** of one entry to the **start** of the next, 20 minutes or more. O3 one collapsed row "לכל הטיול · N" in the trip and חודש views, opening a sheet with the same `itemRow` rows. O4 bands show the stay title only when 3 or more days wide, the week subtitle reads "N לינות". O5 copy below. O6 חודש reuses the same cells and bands (paged by month, with the arrows). O7 transport = slate `#4A5A6A`, the jeep path as a car, wave motion.

## The generic activity colour (kickoff §2)
**`#946200` (amber), tint `#94620026`.** Measured (WCAG relative luminance, CIE76 distance on Machado-simulated colours; the same checks run inside `tests/beta-0-9-4-1.mjs`):
- icon on its own tint: **4.27:1** (needs 3:1); white on the colour: **5.24:1** (band-label rule 4.5:1).
- distance to the nearest other category (food `#C23B33` in all three simulations, market `#B02A6F` under tritan): normal **43.4**, protanopia **25.7**, deuteranopia **12.0**, tritanopia **31.6**. The earlier `#B4532F` was **1.6** from food under deuteranopia. The test requires 10 or more against every Phase A category in every simulation.
The other category colours are the spec's, unchanged. The test also asserts each icon on its tint is at least 3:1 and white on the today green `#216B50` is at least 4.5:1.

## Final copy of every new text
Header: "ציר הזמן", trip name + range ("14–27 בדצמבר 2026"), button "היום". Control: "טיול", "חודש", "שבוע", "יום".
Today strip: during — "היום · {stay} · עוד N ימים", "עוד יום אחד", on the last day "{stay} · היום האחרון"; big line "יום N מתוך M". **O5:** before — "הטיול מתחיל בעוד N ימים", "הטיול מתחיל מחר" (N = 1); after — "הטיול הסתיים". Tiles: "טיסות", "מלונות", "חופשיים".
Trip calendar: "הטיול: 1.10 – 1.11 · N ימים", legend labels "טיסה", "לינה", "אטרקציה", "אוכל", "קניות", "תחבורה", "יום חופשי". Day cell label: "{weekday}, {date}, תוכנית אחת / N תוכניות / יום חופשי".
Next-up card: "הדבר הבא · היום 12:30" / "מחר 11:00" / "{weekday} {date} {time}", badge "בעוד N דק׳" (the existing `relativeTimeLabel`). Whole-trip row: "לכל הטיול · N", sheet "לכל הטיול".
Week: "שבוע N · 13–19 בדצמבר", subtitle "N תוכניות · טיסה אחת / N טיסות · לינה אחת / N לינות" ("אין תוכניות" when empty), part labels "בוקר", "צהריים", "ערב", stay header "{stay} · N לילות", empty week "אין תוכניות בשבוע הזה" / "בחרו שבוע אחר, או הוסיפו פריט.".
Day: "{weekday}, {day} {month}", "יום N מתוך M", pill "היום", night card unchanged ("לינה הלילה: … · לילה N מ־M", "ללא לינה מתוכננת …"), card pill "{category} · {duration} · הזמנה מאושרת", buttons "ניווט" and "פרטים", "זמן פנוי · שעה וחצי", tomorrow "מחר · יום חמישי, 17.12" (or "למחרת" on another day), empty day "אין תוכניות ביום הזה" / "בחרו יום אחר, או הוסיפו פריט.".

## The nine acceptance criteria (spec §7): how each was checked
1. **טיול fits a screen:** the calendar has 3 rows for a 14-day trip (test: `tripWeekRows`, render of 3 `tl-week` rows). Not checked by eye on a phone (see below). The QA trip (32 days) pages by month, as designed.
2. **Bands:** unit tests of `weekBands` over the trip rows (continuous across the week, rounded only at real ends) and a render test of the label rule; live on `qa` the three QA stays render with titles only on the wide bands.
3. **Icons and colours per type, legend, not colour alone:** category table tests, legend built from what is shown, an `aria-label` on every day cell; live legend on `qa` lists the stays and the categories shown.
4. **שבוע:** render test (three parts, "+N", empty slots, only trip days, disabled previous arrow at the trip start); live on `qa` with the simulated clock.
5. **יום:** render tests (done / next / upcoming, countdown, buttons, free time only when both times exist, no done or next on another day); live on `qa` the three QA entries of 5 Oct came out `done`, `next live`, `upcoming`.
6. **Motion:** CSS pins (the `:is(.live, :hover, :focus-visible, …)` rule, no animation on `.ico` at rest, `prefers-reduced-motion` override). Not seen playing.
7. **No sideways scroll at 360–390 px:** measured live at 390 px for all four modes — page overflow 0, no element outside the card; the only clipped text is the stay title in the strip, intended. 360 px was not measured separately.
8. **Trip lengths:** render tests for 14 days, a 51-day trip (paged), the four-mode control; the QA trip (32 days) live. Trips of 1–7 and 8–31 days were not opened live (no such trip on `qa`).
9. **Unchanged behaviour:** `route('timeline')` reset, the arrows (live: month and week and day arrows move as before), the week swipe handler, `schedule:'entire'` items (sheet opened and closed live), no cloud or rules change; `npm run check` green.

## What could not be checked without a real phone
How it looks and feels: the browser pane here is too small to read a screenshot, so the layout was verified from measurements (box sizes, overflow, clipping, 44 px targets), not by eye. Not seen: the motion playing, tap comfort, the colours side by side on a screen, the week matrix with long Hebrew titles. A mid-trip view could not be opened on `qa` with real dates (the QA trip ended on 1 Nov 2026 and today is later); it was checked with the page's clock set to 5 Oct 2026.

## Where the spec did not fit the code, and small deviations
- **Palette:** the app's own tokens are warm (`--bg #FCFAF7`, `--ink #123F42`, `--border`), the mockup used cool greys. Neutrals use the app tokens; the spec's green `#216B50` (on `#E6F4EC`) is used for today, the countdown badge and the "היום" button, because its contrast was the one measured by planning.
- **Day view arrows:** the mockup had no way to leave the current week; a previous/next day arrow was added at each end of the day header.
- **Free time** is measured from the **end** of the previous entry (a known end time) to the next start. With only start times it would say "free" during the event itself, so entries without an end time produce no gap row.
- **Whole-trip grid:** shown when the trip covers at most **4** week rows (the spec said 3 for one screen, 4 for one screen plus a little); longer trips page by month.
- **Out-of-trip days** in the calendar are blank unless an item sits on them; in the week view, days outside the trip are not listed (unless they hold an item). Week numbers count the Sunday-first weeks from the week that holds the trip start, so a trip starting mid-week has a short "שבוע 1".
- **חודש** sits between טיול and שבוע in the control.
- **Stay colour in bands** stays on the existing `STAY_HUES` rotation; planning measured it (4.75 to 5.99 for white labels). Not re-measured here.
- The activity icon is the spec's mountain path.

## Notes
- Windows line endings: a `git stash` round-trip rewrote the working copies of five files as CRLF; they were converted back to LF before anything was committed, so the diffs are clean. No stash was used after that.
- The branch is 29 commits ahead of `origin` (unpushed, as before): `git push origin version/V7` from the Product Owner's machine.
