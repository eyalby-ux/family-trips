# Beta 0.9.4.1 ציר הזמן redesign — summary for the QA agent

**Start here.** The full checklist is `QA_BRIEF_V1.md` (same folder); this page is the short version, the order to work in, and a results template.

## What to test
**Build `0.9.4.1-6c19cc2d`** at https://qa--familytripz.netlify.app (Settings → אודות shows `0.9.4.1`). `qa` only: do not touch or promote Production (`0.9.4-5b5524bd`). Test on a **real phone**, ideally the installed app. The developer could only measure the layout (no sideways scroll at 390 px, 44 px targets); nobody has looked at it on a phone.

It is a UI-only redesign of the ציר הזמן page: the control **טיול / שבוע / יום** (חודש only for trips of 32+ days), a compact trip calendar with an icon chip per item and stay bands, a week matrix (בוקר / צהריים / ערב), and a day timeline with done / next / upcoming items. Each category has its own icon and colour (flight blue, stay indigo, activity amber, food red, shopping magenta, transport slate, free day grey); icons move only on hover or focus and for today and the next item. Spec: `TIMELINE_REDESIGN_SPEC_V1.md`; what was built and what was not seen: `IMPLEMENTATION_REPORT_V1.md`.

## Set up first (the developer could not)
The QA Test Trip (1 Oct – 1 Nov 2026, 32 days) **has already ended**, so it only shows "הטיול הסתיים" and no next-up card. You need trips whose dates include today:
- one of **1–7 days**, one of **8–31 days** and one of **32 days or more** (create them, or change the dates of a copy), each with a few dated items of different types (flight, hotel stay, activity, restaurant, shopping place, a rental) on several days, including two or more items in one part of a day, an event with an end time, and an empty day;
- one trip that **starts in the future** and one with **no dated items**;
- an item with a location (for "ניווט") and a whole-trip item (insurance) for the "לכל הטיול" row.
Do not run git in the repository checkout (stale lock files have blocked commits before); work through the app and the files you are given.

## Order of work (most valuable first)
1. **The one-glance claim:** the trip view of a 2–3 week trip shows the whole calendar and today strip without scrolling the calendar. Say yes or no on your phone's screen size.
2. **Colours:** can you tell the categories apart at a glance, above all **amber activity next to red food** (the pair planning flagged)? Report the device and any colour-vision difference.
3. **Today strip wording (draft, please confirm or correct):** during — "היום · {stay} · עוד N ימים", "עוד יום אחד", "היום האחרון"; before — "הטיול מתחיל בעוד N ימים", "הטיול מתחיל מחר"; after — "הטיול הסתיים".
4. **יום:** done / next / upcoming states, the countdown, "ניווט" (only with a location) and "פרטים", "זמן פנוי" only after an event with an end time (20+ minutes), never a travel time, the day arrows, the strip.
5. **שבוע:** rows, "+N", empty slots, disabled arrows at the trip ends, swipe between weeks, long Hebrew titles stay inside their cells.
6. **Trip lengths:** 1–7 days (no שבוע or חודש), 8–31 (שבוע), 32+ (חודש and paging by month with the arrows).
7. **"לכל הטיול" sheet**, **motion** (hover or focus; reduce-motion setting off = nothing moves), **no sideways scroll at 360 px**, and the **regression** items 10 in the brief (Today, item pages, documents, bottom nav).

## Known limits, do not report as new
Phase A only: an activity is one generic amber chip (finer icons need a later field). No travel time. The mid-trip views were checked by the developer only with the page clock set back; the motion and the colours side by side were not seen by anyone yet. The Production build is unchanged; the branch is unpushed.

## Report back (template)
| # | Item | Pass / fail | Device and browser | Notes, steps, screenshot |
|---|---|---|---|---|
| 1 | Trip view is one glance | | | |
| 2 | Categories easy to tell apart (amber vs red) | | | |
| 3 | Today strip wording (confirm or correct) | | | |
| 4 | יום view | | | |
| 5 | שבוע view | | | |
| 6 | Trip lengths 1–7 / 8–31 / 32+ | | | |
| 7 | "לכל הטיול" sheet, motion, 360 px, regression | | | |

Always give the build string you tested. List any Hebrew wording you would change. For a failure: the exact steps, the trip's dates and length, and a screenshot.
