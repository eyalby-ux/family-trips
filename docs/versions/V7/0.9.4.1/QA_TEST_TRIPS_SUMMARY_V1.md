# Beta 0.9.4.1 — the dedicated test trips — summary for the QA agent

**Read with** `QA_AGENT_SUMMARY_V1.md` and `QA_BRIEF_V1.md`. Two things in those two files are out of date and this page wins:
1. **Build:** test **`0.9.4.1-3a81ac41`** (not `6c19cc2d`) on https://qa--familytripz.netlify.app. Settings → אודות shows `0.9.4.1`.
2. **Stay bands are gone** (decision of the Product Owner on 2026-11-24, see `ADDENDUM_STAYS_STRIP_V1.md`). The טיול view now has a **"לינות" strip** above the calendar (one proportional bar of the trip's nights: a segment per hotel, a grey segment for nights with no hotel, the hotel's dates and nights under it, a marker on tonight, a thin dashed lane per rental), and the **days are tinted in the colour of the hotel you sleep in**. Day cells are smaller (58 px), a hotel's check-in and check-out have no chip, and a day shows at most three chip slots (four items = two chips and "+2"). Wherever the brief says "bands", test the strip and the tinted days instead. The strip and the tinted days have **not been looked at by anyone yet** (covered by render tests only), so please judge them first.

## The four trips (all in the Product Owner's account, created 2026-11-24)
Names start with "QA ציר זמן". Open one from Settings → הטיולים שלי. **Dates include today (24 Nov 2026)** so the mid-trip views are real.

| Trip | Dates | Modes you should see | Today |
|---|---|---|---|
| **QA ציר זמן · 5 ימים** | 22–26 Nov | טיול / יום (no שבוע, no חודש) | day 3 of 5 |
| **QA ציר זמן · 14 ימים** | 18 Nov – 1 Dec | טיול / שבוע / יום | day 7 of 14 |
| **QA ציר זמן · 40 ימים** | 10 Nov – 19 Dec | טיול / חודש / שבוע / יום; the calendar pages by month with arrows | day 15 of 40 |
| **QA ציר זמן · ריק (עתידי)** | 5–12 Dec | טיול / שבוע / יום | starts in 11 days |

## What is in them
**5 days:** hotels Riverpark Hotel (22–25) and Nimman Boutique (25–26); a rental (24–26); flights 22 (to Bangkok), 25 (to Chiang Mai), 26 (home); 23 Nov: Grand Palace, street noodles, river cruise, night market; **24 Nov (today):** floating market and a lunch earlier (done), then dinner 22:30 and a shopping place 23:30 (the next ones); whole-trip insurance ("לכל הטיול · 1"). No free day.
**14 days:** hotels Bangkok Riverside (18–22), Chiang Mai Villa (22–27), Beach Resort Samui (27 Nov–1 Dec); rental 22–27; flights 18, 22, 27 and 1 Dec; activities, restaurants and a night market on several days; **today:** Doi Suthep and lunch (done), massage at 22:00 (next); **free days** in the middle of the stays (about 5); insurance.
**40 days:** five hotels (Bangkok Riverside 10–17, Chiang Mai Villa 17–30, Pai Hideaway 28 Nov–2 Dec, Beach Resort Samui 30 Nov–8 Dec, Phuket Marina 8–19 Dec); rental 17–30; flights 10 Nov, 17 Nov, 30 Nov, 8 Dec, 19 Dec; a few activities and meals; about 26 free days; insurance. **Two overlapping hotel pairs on purpose** (Chiang Mai Villa and Pai Hideaway on 28–30 Nov; Pai Hideaway and Beach Resort Samui on 30 Nov–2 Dec): in the strip the **earlier hotel keeps the shared nights**, so Pai shows 30 Nov–2 Dec and Samui 2–8 Dec. That is the designed behaviour; say if you think it is wrong.
**Empty future trip:** no items at all.
Nearly every item has a location (for "ניווט"); only the flights have end times, so "זמן פנוי" rows can appear only after a flight.

## What to check on which trip
| Check (numbers from `QA_BRIEF_V1.md`) | Trip |
|---|---|
| 1 one-glance trip view; strip and tinted days read well; the next-up card | **14 days** (three week rows) and **5 days** |
| 2 amber activity next to red food; the other categories | **14 days**, any day with several items |
| 3 today strip wording: "היום · {hotel} · עוד N ימים" | 5, 14 and 40 days |
| 3 "הטיול מתחיל בעוד N ימים"; no strip, no next card, free-day sun on every day | **empty future trip** |
| 3 "הטיול הסתיים": use the old **QA Test Trip** (ended 1 Nov) | QA Test Trip |
| 4 יום: done / next / upcoming, the countdown badge, "ניווט", "פרטים", the week strip, the arrows | **5 days** (today has done and next items) |
| 5 שבוע: rows, "+N", empty slots, the stay header per hotel, arrows at the trip ends, swipe | **14 days**, **40 days** |
| 6 trip lengths: no שבוע on 5 days; חודש only on 40; paging by month on 40 | all four |
| 7 "לכל הטיול · 1" and its sheet | 5, 14 and 40 days (each has insurance) |
| Overlapping hotels and the rental lane in the strip | **40 days** |

## Things that change by themselves
Today's items are set for the evening of 24 Nov (22:00 and later), so on 25 Nov they are all past and the "next" card shows the next day's first item. The trips end on 26 Nov, 1 Dec and 19 Dec; the empty trip starts on 5 Dec. After that the dates no longer include today; make a copy and change its dates, or ask the developer to create new ones.

## Housekeeping
The trips were made through the app's own forms, so they sync like any trip and also show in the Production app of the same account. They can be deleted from Settings → מחיקה. Please do not edit the dates or items of these trips while testing; add your own items to a copy if you need more. The branch is unpushed; Production is untouched.
