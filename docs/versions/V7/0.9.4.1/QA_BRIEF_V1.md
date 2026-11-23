# Beta 0.9.4.1 — ציר הזמן redesign — QA brief

**Build to test:** `0.9.4.1-6c19cc2d` on `https://qa--familytripz.netlify.app` (Settings → אודות shows `0.9.4.1`). `qa` only; Production runs `0.9.4-5b5524bd` and must not be touched or promoted. Read first: `TIMELINE_REDESIGN_SPEC_V1.md` (what it should look like; the live design is https://claude.ai/artifact/DTSxSBmuTADtWLLdrGT1LQ, private to the Product Owner) and `IMPLEMENTATION_REPORT_V1.md` (what was built and what was not seen). Test on a **real phone** and an installed app if you can; the developer could only measure the layout, not look at it.

## What changed
The ציר הזמן page: one header, the control **טיול / שבוע / יום** (**חודש** appears only for trips of 32 days or longer; שבוע only for 8 days or longer), and three redesigned views.
- **טיול:** the calendar of only the trip's weeks, an icon chip per item in each day, stay bands (titled when 3 or more days wide), a today strip, a next-up card, a legend, and a "לכל הטיול · N" row when the trip has whole-trip items. The long list below the calendar is gone.
- **שבוע:** one row per day with three parts of the day (בוקר, צהריים, ערב); a slot with several items shows the earliest and "+N".
- **יום:** a strip of the week's days with a dot per item, the night card, then a vertical timeline — done, **next** (countdown, "ניווט", "פרטים") and upcoming — with "זמן פנוי" between events that have an end time, and a "מחר" teaser.
- Each category has its own icon and colour: טיסה (blue), לינה (indigo), אטרקציה (amber), אוכל (red), קניות (magenta), תחבורה (slate), יום חופשי (grey sun). Icons move only on hover or focus and for today and the next item.

## Trips to test with
The QA Test Trip (1 Oct – 1 Nov 2026, 32 days) has all four modes but **has already ended**, so it shows "הטיול הסתיים" and no next-up card. Please also use trips whose dates include today, of these lengths (create them, or change the dates of a copy): **1–7 days** (no שבוע, no חודש), **8–31 days** (שבוע, no חודש), **32 days or more** (חודש, and the trip view pages by month). A trip that starts in the future ("הטיול מתחיל …") and one with no dated items are worth a look too. A trip that starts mid-week shows a short first week.

## To test on the phone
1. **טיול:** all of the calendar and the today strip are visible without scrolling for a trip of about two to three weeks; tapping a day opens it in יום; the bands run across the week boundary and are rounded only where the stay really starts and ends; the chips match what is on the day (check one day against its יום view); a day with nothing on it shows the grey sun; today is highlighted; past days are dimmer.
2. **Colours and icons:** say whether the categories are easy to tell apart at a glance, especially **אטרקציה (amber) next to אוכל (red)**, which was the one pair planning flagged; report your device and whether you have any colour-vision difference.
3. **Today strip:** the text during the trip ("היום · {stay} · עוד N ימים", "עוד יום אחד", "היום האחרון"), before it ("הטיול מתחיל בעוד N ימים", "הטיול מתחיל מחר") and after it ("הטיול הסתיים"). **Please confirm or correct this wording** — it is a draft (open point O5).
4. **Next-up card:** later today it shows the next entry with "בעוד N דק׳"; with nothing left today it shows the first entry of the next day with entries ("מחר 11:00"); tapping it opens that day.
5. **שבוע:** the rows, the "+N" badge, empty slots, the arrows (the previous arrow is disabled in the trip's first week and the next in its last), and the swipe left and right between weeks; a long Hebrew title stays inside its cell (two lines at most).
6. **יום:** done / next / upcoming look different; the next item has the countdown, "ניווט" opens the map (only for an item with a location) and "פרטים" opens the item; the arrows at the ends of the header move a day; the strip changes the day; a "זמן פנוי" row appears only after an event with an end time and 20 minutes or more before the next one; no travel time is ever shown.
7. **"לכל הטיול":** a trip with whole-trip items (insurance and so on) shows the row; it opens a sheet with the same rows the old group showed; opening an item from the sheet closes it; closing with the X works.
8. **Motion:** hover or focus a day cell or a timeline row and the icon moves; at rest only today's cell and the next item move; with the phone's "reduce motion" setting on, nothing moves.
9. **No sideways scroll** on any of the views, at 360 px width as well; nothing overlaps in the cells, the week rows or the cards; every control is easy to tap (the day cells are about 44 px wide on a 390 px phone).
10. **Regression:** the Today screen, the item pages and the documents list are unchanged; the bottom nav opens ציר הזמן as before and returns to the trip view; switching modes keeps a sensible day (today if it is inside the trip).

## Known limits, do not report as new
Phase A only: an activity is one generic amber chip (the finer icons — temple, elephant, boat — need a later `activityKind` field). No travel time. The mid-trip views were not opened on `qa` with real dates (only with the clock set back). The motion and the colours side by side were not seen by the developer. Production is not promoted; the branch is unpushed.

## Report back
For each numbered item: pass or fail, the build string, the device and browser, and for any failure the exact steps and a screenshot. Please list any Hebrew wording you would change, and say whether the trip view (item 1) really is one glance on your phone.
