# Beta 0.9.4.1 — ציר הזמן redesign (design spec for the Planning and Development agents)

**Status: designed, not implemented.** Date: 2026-11-23. Requested by the Product Owner. Builds on `0.9.4` (live on Production as `0.9.4-5b5524bd`). UI only: no new data is required for Phase A (section 6).

**Design source (visual truth):** the design canvas, three phone screens (390 px wide), https://claude.ai/artifact/DTSxSBmuTADtWLLdrGT1LQ. The same source is in this folder under `mockup/` (`Main.dc.html` = trip view, `Week.dc.html`, `Day.dc.html`, `canvas.json`). They are files of the design tool, not web pages: read them for the exact colours, SVG paths, sizes and Hebrew strings; do not ship them. All data in the mockup (Thailand, hotel and city names, "in 40 minutes") is sample data.

## 1. The request, in the Product Owner's words
- Re-think the ציר הזמן page: easy to navigate, friendly, and a day, a week or the whole trip can be reviewed at a short glance; attractive and clean.
- Each activity gets its own icon (and animation), and colours make the items easy to tell apart.
- The trip-level view must look like the current "כל הטיול" calendar (month grid with stay bands and dots), at the top of the page, and must **avoid long scrolling**.
- The week and day views were approved as drawn.

## 2. What exists today (0.9.4) and what changes
Today (`src/v5-app.js` `timeline()`, `timelineCalendar()`, `tlDayView()`, `tlRibbon()`; pure logic in `src/timeline-view.js`): one segmented control `TL_MODES` = יום / שבוע / חודש / כל הטיול (week only when the trip is 8 days or longer, month only for 32 days or longer: `availableTimelineModes`), the month calendar always on top, and below it either the day's agenda or a ribbon list of days (week, month, whole trip). The ribbon list is what makes "כל הטיול" a long scroll.

| Today | 0.9.4.1 |
|---|---|
| Control: יום / שבוע / חודש / כל הטיול | Control: **טיול / שבוע / יום** (+ חודש, only when the trip is 32 days or longer, as today). `טיול` is the existing `all` mode. |
| "כל הטיול": month calendar + ribbon list of every day | **Trip view: a compact calendar of only the weeks the trip covers, no list below it**, plus a today strip and a next-up card (section 3.1) |
| Week: shaded calendar + ribbon rows | **Week view: a day × part-of-day matrix** (section 3.2) |
| Day: calendar on top + agenda | **Day view: a 7-day strip, the night card, a vertical timeline with a "next" item** (section 3.3). The month calendar is no longer shown above the day. |
| Dots by item type (3 max), one colour per type | **An icon chip per item** (up to 4 per day cell), colour and icon per category (section 4) |

Kept as is: the stay bands under the dates (`weekBands`, `stayHue`), the legend that lists only what is on screen, the per-mode arrows (`shiftTimeline`), the week swipe, the "לכל הטיול" group of `schedule:'entire'` items (the mockup does not draw it; see open point O3), the empty-state copy, the `route('timeline')` reset (mode `all`, cursor = trip start).

## 3. The three views

Common frame, all views: page title "ציר הזמן" (26 px / 700) with the trip name and date range under it ("תאילנד · 14–27 בדצמבר 2026"); a "היום" pill button at the end of the title row that jumps to today's day view (44 px high, green-soft background, `#216B50` text, sun icon); the segmented control (44 px segments, selected = ink `#14223A` with white text, group background `#E8EDF2`, radius 14); the existing bottom nav, unchanged.

### 3.1 טיול (trip) — the new compact calendar
Fits about one phone screen (940 px in the mockup including the bottom nav); no scrolling for trips of up to 3 calendar weeks.
1. **Today strip:** "היום · {city or stay} · עוד N ימים" (13 px, muted), "יום 3 מתוך 14" (24 px / 700, "מתוך 14" 16 px muted), and three stat tiles at the other end: flights, hotels, free days (icon + number + label: "טיסות", "מלונות", "חופשיים"). Free day = a day inside the trip with no dated item and no check-in or check-out. Before or after the trip, the strip reads "הטיול מתחיל בעוד N ימים" / "הטיול הסתיים" (copy to be confirmed, O5).
2. **Calendar card** (white, radius 20, 1 px `#E3E9EF` border, soft shadow): month title ("דצמבר 2026") and "הטיול: 14.12 – 27.12 · 14 ימים"; weekday letters א׳–ש׳ (Sunday first, as today); **only the weeks that contain trip days** (here 3 rows), days outside the trip left blank.
   - **Day cell** (min height 82 px, one `<a>`/button, 44 px minimum touch width): the date number (26 px circle; today = filled `#216B50` with white number, and the whole cell tinted `#E6F4EC`), then up to **4 icon chips** (18 × 18, radius 6, 12 px icon, two per line). More than 4 items: show 3 chips and a "+N" chip. Past days: number muted, chips at 60% opacity. A free day shows one grey sun chip.
   - **Stay bands** under each week row: 20 px high, one per stay, spanning its days; rounded (10 px) only where the stay really starts or ends, square where it continues into the next week (this is today's `weekBands` result: `roundStart`/`roundEnd`). The label (stay title, white 11.5 px / 600, no wrapping, clipped) shows only when the band is 3 or more days wide; narrower bands show colour only.
   - **Legend** at the bottom of the card (hairline above): the stays and the item categories present in the shown range, as small pills.
3. **Next-up card** (white, 2 px border in the colour of the item's category, radius 18): a 42 px filled circle with the category icon (animated, section 4.3), "הדבר הבא · היום 12:30", the title, and a green badge "בעוד 40 דק׳". It opens the day view. When nothing is left today it shows the next dated item ("הדבר הבא · מחר 11:00"); when there is nothing at all, the card is omitted.
4. **Tapping a day** opens the day view on that day (today: `calendar-date` action, which already sets mode `day`).
5. **Trips longer than 3 weeks:** the calendar shows one calendar month at a time with the existing arrows (`timeline-shift`, `shiftTimeline`), exactly like today's "כל הטיול"; the trip line says "הטיול: …". No inner scroll. (A trip that crosses a month boundary inside the first 3 weeks shows both months' weeks in one grid; the month title reads "דצמבר 2026 – ינואר 2027".)

### 3.2 שבוע (week) — day × part-of-day matrix
1. Week navigation row: previous (44 px round button), the title "שבוע 1 · 14–20 בדצמבר" with "19 תוכניות · 2 טיסות · 2 ערים" under it (use "N תוכניות · N טיסות · N לינות" with real data, see O4), next. The previous button is disabled on the first week and the next on the last.
2. Column labels: בוקר (before 12:00), צהריים (12:00–16:59), ערב (17:00 and later). A day's own item with no time goes to בוקר.
3. One row per day (a link to that day): a 50 px date block (weekday letter, number; 4 px start border in the stay colour; today filled `#216B50`), then three cells (min height 78). A **filled cell** has the category tint, a 1 px border in the category colour at 20% and a 4 px start border in the full category colour; inside: the category icon (16 px), the time (13 px / 600, LTR), a title clamped to 2 lines. If the slot holds more than one item, the first by time is shown with a dark "+N" badge. An **empty cell** is dashed `#CFD8E1`. Today's row has the `#E6F4EC` background.
4. A thin stay header row ("בנגקוק · 3 לילות") appears before the first day of each stay, with the stay colour dot (replaces the ribbon's coloured bars).
5. Legend at the bottom. The week swipe stays.
6. Week mode keeps its rule: available for trips of 8 days or longer.

### 3.3 יום (day)
1. **Day strip:** the 7 days of the current week (44 px+ touch height, 72 px tall): weekday letter, number, and one dot per item (max 4); selected = ink background and white text. Tapping selects the day. Arrows/swipe change the week; the existing `timeline-shift` for day moves one day.
2. **Day header:** "יום רביעי, 16 בדצמבר", stay colour dot + "בנגקוק · יום 3 מתוך 14", and a green "היום" pill when it is today.
3. **Night card** (existing `nightStay` result): bed chip, "הלילה · {stay title}" (or "באותו לילה" for another day), "לילה אחרון … · צ'ק-אאוט מחר 11:00" / "לילה N מ־N". No stay: "ללא לינה מתוכננת הלילה" (today's string).
4. **Vertical timeline** (`dayEntries`, check-in and check-out entries included): three columns, time (16 px / 600, LTR, duration under it when known), a 30 px rail circle in the category colour with the white icon, and the card. Rail line 2 px `#D5DDE5`, starting at the first circle and ending at the last. States:
   - **Done** (today only, start time before now): circle at 55% opacity with a small green check badge; card `#F0F3F7`, text muted.
   - **Next** (the first entry at or after now, as `next` already is in `tlDayView`): white card with a 2 px border in the category colour, a shadow, a pulsing ring on the circle, a green badge ("בעוד 40 דק׳", `relativeTimeLabel`), and two 44 px buttons: "ניווט" (opens the map link, `mapsUrl`, shown only when there is a location) and "פרטים" (opens the item).
   - **Upcoming:** white card, 1 px border, 5 px start border in the category colour.
   - Card content: title, a pin icon and place (`provider` or `location`, as today), and a small category pill with the meta line (duration, "הזמנה מאושרת" when a confirmation number exists, "שולחן ל־N", and so on, from the item's own fields only; nothing invented).
   - **Gap rows** between entries: "נסיעה · 40 דק׳" or "זמן פנוי · כשעה". Computed only when both entries have times and the gap is 20 minutes or more; "נסיעה" only when the item has a travel time (not available in the data today, so Phase A shows only "זמן פנוי · …"; O2).
5. **Tomorrow teaser** (dashed card, opens tomorrow): "מחר · יום חמישי, 17.12 · בדרך לצ'יאנג מאי" and the times of tomorrow's first three entries. Omitted on the last day.
6. Empty day: the existing empty state ("אין תוכניות ביום הזה").

## 4. Visual language

### 4.1 Tokens (from the mockup)
Fonts: Heebo (already the app font). Page `#F5F7FA` (close to today's `--bg`), card `#FFFFFF`, ink `#14223A` (`--ink`), muted text `#5B6676`, hairline `#E3E9EF`, selected/today green `#216B50` on `#E6F4EC`, dashed `#CFD8E1`, rail `#D5DDE5`. Sizes: title 26/700, section 17/700, body 15–16, meta 13, chips and legend 12–12.5, nav 11.5. Radii: card 20, row 16–18, control 14, chip 6–9. Touch targets 44 px or more (the mockup's chips are decorative and sit inside a 44 px+ day cell).

### 4.2 Categories: icon and colour (24 px grid, stroke 2, round caps and joins, `fill:none`)
Colour = icon stroke and bar/border; tint = the same colour at about 12–15% alpha (the mockup hex values are given). Text is always the ink colour on top of a tint, never the category colour. The category is also named in the legend and in the cell's `aria-label`, so colour is never the only signal.

| Category | Mockup key | Colour | Tint | Icon path (`d`) | Animation |
|---|---|---|---|---|---|
| טיסה | flight | `#1F5FA8` | `#1F5FA81F` | `M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z` | fly: drifts up and tilts |
| לינה | hotel | `#5B49B0` | `#5B49B01F` | `M3 19V5M3 10h16a2 2 0 0 1 2 2v7M3 16h18M7 10v6` | glow: slow opacity pulse |
| תרבות | culture | `#9A6A0C` | `#C58A1426` | `M3 21h18M5 21V11M19 21V11M9 21v-5h6v5M12 3l9 6H3z` | glow |
| טבע וחיות | wildlife | `#2A7D44` | `#2A7D441F` | `M8.5 9.5h.01M15.5 9.5h.01M5 13.5h.01M19 13.5h.01M12 12c-3 0-5 3-5 5.5 0 1.5 1.5 2 3 1.5 1-.3 1.5-.5 2-.5s1 .2 2 .5c1.5.5 3 0 3-1.5 0-2.5-2-5.5-5-5.5z` | pop: scales up and down |
| טבע (ג'יפ) | jeep | `#2A7D44` | `#2A7D441F` | `M4 16l1.5-5h13L20 16M3 16h18v3H3zM7 19v1.5M17 19v1.5M9 11l1-3h4l1 3` | wave: slides sideways |
| מים | boat | `#0B7C93` | `#0B7C931F` | `M12 3v11M12 5c3 1 5 4 6 9h-6M5 17h14l-2 3H7z` | bob: rocks and bobs |
| אוכל | food | `#C23B33` | `#C23B3320` | `M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 21V3c-2.5 1-4 4-4 8 0 2 1 3 4 3` | pop |
| אוכל (בישול) | cooking | `#C23B33` | `#C23B3320` | `M6 14a4 4 0 0 1 2-7.4 4 4 0 0 1 8 0A4 4 0 0 1 18 14v6H6zM6 17h12` | stir: rocks side to side |
| קניות | market | `#B02A6F` | `#B02A6F1F` | `M3 9l2-5h14l2 5M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 12v8h14v-8` | wave |
| פינוק | wellness | `#C2631C` | `#E07B3926` | `M12 20c-4-1-7-4-8-9 3 0 5 1 8 5 3-4 5-5 8-5-1 5-4 8-8 9zM12 16c-2-3-2-7 0-11 2 4 2 8 0 11z` | pop |
| חופשי (יום ללא תוכניות) | free | `#5B6676` | `#EEF1F5` | `M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4` | glow |

Stay (city or hotel) colours for bands and header dots stay on today's `STAY_HUES` rotation (`stayHue`); the mockup uses `#2F6B8F`, `#9C4F6E`, `#5E7A3A`, which are the same family. White text on a band must meet 4.5:1; verify with a contrast checker when the final hues are fixed (the mockup values were chosen by eye and not measured).

### 4.3 Animation
CSS only, no JavaScript timers. Each icon has the keyframes in the table (about 1.4–2.2 s, ease-in-out, infinite, movement of 2 px, 6–8 degrees or 20% scale at most). They run **only** on (a) hover or keyboard focus of the element containing the icon (pointer devices), (b) the **today** cell and the **next** item, which are the only things allowed to move continuously. The next item's circle also has a pulsing ring (a 12 px box-shadow fade, 1.8 s). `@media (prefers-reduced-motion: reduce)` turns every animation off. Icons use `transform-box: fill-box; transform-origin: center`. Nothing animates inside the week matrix at rest.

## 5. Category mapping
Real items have `type` in `flight`, `hotel`, `car` (תחבורה), `activity`, `restaurant`, `shoppingPlace`, and others that do not appear on the timeline (`insurance`, `contact`, `document` are `entire` or undated). Today's `KIND_COLOURS` has one colour per type.

**Phase A (in scope for 0.9.4.1, no new data):**
- flight → טיסה; hotel (and any stay) → לינה; restaurant → אוכל; shoppingPlace → קניות; activity → a generic activity chip (colour `#B4532F`, tint `#C8644221`, the mountain path `M3 20 9 9l4 7 2.5-3.5L21 20z`, animation pop); car (תחבורה) → a transport chip: **not drawn in the mockup**, proposed slate `#4A5A6A`, the jeep path above is reused as a car, animation wave.
- The legend lists only the categories on screen.

**Phase B (separate decision, O1):** the mockup's finer icons (culture, wildlife, jeep, boat, cooking, wellness) need to know what an activity is. Two ways: (1) an optional field `activityKind` on `activity` items, picked from a chip row in the item form (תרבות, טבע וחיות, מים, הרפתקה, בישול, פינוק, אחר); an optional field needs no backfill and no Firestore rule change, old items simply use the generic chip; (2) a Hebrew keyword guess from the title (cheap, but wrong often; not recommended). Phase A ships without either and still delivers the layout, the colours by type, the bands and the animation.

## 6. Implementation notes
**Data model:** none in Phase A. `activityKind` is optional and Phase B only.

**Pure logic (`src/timeline-view.js`, unit-tested):**
- `tripWeeks(trip, cursor)`: the Sunday-first week rows that contain trip days (3 rows for the sample), `null` for days outside the trip; for a longer trip, the weeks of the calendar month of the cursor (what `monthWeeks` does today).
- `dayPart(time)`: `morning` (no time or under 12:00), `noon` (12:00 to 16:59), `evening` (17:00 and later).
- `weekMatrix(items, stays, weekStart)`: for each of the 7 days, three cells `{entry, more}` where `entry` is the earliest by time and `more` the count of the rest.
- `dayCategory(item)`: the category key from section 5 (Phase A: by `type`; Phase B: `activityKind` first).
- `freeDay(items, stays, key)`, `tripProgress(trip, todayKey)`, `dayGaps(entries)`.
- Reuse, do not rewrite: `dayEntries`, `weekBands`, `stayList`, `nightStay`, `ribbonRange`, `shiftTimeline`, `timeText`, `upNextItem` and `relativeTimeLabel` for the next-up card.

**UI (`src/v5-app.js`):** replace `timeline()`, `timelineCalendar()` (new cell and band markup), `tlRibbon()` (removed for `all`; the new week matrix replaces it for `week`), and extend `tlDayView()` (strip, state per entry, gaps, teaser). Keep the actions `timeline-mode`, `timeline-shift`, `calendar-date`, the swipe listener and the `route('timeline')` reset. `TL_MODES` order and labels: `all` → "טיול", `week` → "שבוע", `day` → "יום", `month` → "חודש". Icons are inline SVG strings from one `CATEGORY` table (colour, tint, path, animation class), never emoji.

**Styles (`src/styles.css`):** extend the `.tl-*` block; add `.ico`, the keyframes `fly bob pop wave glow stir ring`, `.live .ani-*`, hover/focus rules and the reduced-motion override. RTL: the 7-column grid starts at the right (Sunday = column 1); band corner radii map start to the right (`border-radius: 0 10px 10px 0` for a stay that starts in the row); times and ranges inside Hebrew text use `<bdi dir="ltr">`; chevrons keep the `icon-directional` mirroring class.

**Accessibility:** every day cell is one control with an `aria-label` ("רביעי 16, 4 תוכניות" / "…, יום חופשי"); chips and decorative icons are `aria-hidden`; the segmented control is a group with `aria-pressed`; focus ring `2px #216B50`, offset 2; the colour is always backed by an icon and a legend; animation respects reduced motion.

**Performance:** at most about 21 day cells × 4 chips on the trip view; no per-chip listeners (delegated clicks, as today).

**Tests (new `tests/beta-0-9-4-1.mjs`, registered in `package.json`):** `tripWeeks` for the sample trip (3 rows, blanks outside the trip, Sunday first), `dayPart` boundaries (11:59, 12:00, 16:59, 17:00, no time), `weekMatrix` (two items in one slot give `more:1`, earliest first), `dayCategory` for every type, `freeDay`, band radius flags across a week boundary, the next-up pick including the "nothing left today" and "after the trip" cases, `prefers-reduced-motion` and the legend source pinned as literal strings, and the removal of the ribbon from `all` mode. The version string goes to `0.9.4.1`.

## 7. Acceptance criteria
1. **טיול:** on a 390 × 844 phone, a 14-day trip shows the whole calendar, the today strip and the next-up card without scrolling the calendar itself (the page may scroll slightly under the bottom nav); tapping a day opens it.
2. Stay bands are continuous across the week boundary, rounded only at the real start and end; the labels show only when the band is 3 days or wider.
3. Each item type shows its own icon and colour in the trip, week and day views; the legend lists exactly what is shown; nothing relies on colour alone.
4. **שבוע:** a week of 7 days with several items per day shows one row per day and three parts of the day; "+N" appears only when a slot holds more than one item; empty slots are visibly empty.
5. **יום:** done, next and upcoming items look different; the next item has the countdown and the buttons; gaps appear only when both times exist.
6. Animations move only on hover/focus, today and the next item; with reduced motion nothing moves.
7. No horizontal scroll at 360 px; text does not overlap in the chips, cells or cards with long Hebrew titles (cells clamp to 2 lines).
8. Trips of 1 to 7 days (no week mode), 8 to 31 days, and 32 or more days (month mode) all render; a trip with no dated items shows the empty state; items outside the trip dates keep today's "מחוץ לטווח" handling.
9. Existing behaviour is unchanged: `route('timeline')` reset, swipe in week mode, `schedule:'entire'` items, no cloud or Firestore change, `npm run check` green.

## 8. Open points for the Planning Agent and the Product Owner
- **O1 (Phase B):** add the optional `activityKind` field (item form picker) so the finer icons can be used, or ship Phase A only. Recommendation: ship Phase A first, add `activityKind` in a following small version.
- **O2:** travel time between items ("נסיעה · 40 דק׳") is not in the data today. Recommendation: drop it in Phase A and show only free time.
- **O3:** the "לכל הטיול" group (`schedule:'entire'` items) is not in the mockup. Recommendation: a one-line collapsed row under the calendar in the trip view ("לכל הטיול · N", opens a sheet).
- **O4:** the mockup labels bands by city; the app only knows stays (hotel and rental titles). Recommendation: label with the stay title (clipped), and let the week subtitle say "N לינות" instead of "N ערים".
- **O5:** copy for before and after the trip in the today strip.
- **O6:** for the 32-day-and-longer "חודש" mode, use the same calendar cell and band markup; no separate design was drawn.
- **O7:** the transport category (car) colour and icon are proposed, not drawn.

## 9. Files in this folder
- `TIMELINE_REDESIGN_SPEC_V1.md`: this document.
- `mockup/Main.dc.html` (trip), `mockup/Week.dc.html`, `mockup/Day.dc.html`: the design source (design-tool files, kept as the visual reference).
- The live, clickable design: https://claude.ai/artifact/DTSxSBmuTADtWLLdrGT1LQ (private to the Product Owner; share it from the page's Share menu if the other agents need to open it).
