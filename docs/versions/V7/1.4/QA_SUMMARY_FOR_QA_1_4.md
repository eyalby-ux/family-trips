# Release 1.4 — summary for the QA agent (האתגר היומי, the Daily Challenge)

**Round 2:** start with `QA_SUMMARY_FOR_QA_1_4_ROUND2.md`.
**Build under test:** `1.4-c80ca54f` (round 1 ran on `1.4-c15f1b55`) on https://qa--familytripz.netlify.app (Settings → אודות). Production is still 1.3. Full test plan with numbered cases: `QA_PHONE_CHECKLIST_1_4.md`. Full detail: `IMPLEMENTATION_REPORT_1_4.md`.

## What it is
A game, first tile in "משחקים", that gives the family **one challenge per trip per day**: a small task done together, proven with a photo or a short video. Each created challenge uses **one of the 10 shared daily AI calls** (per account, per UTC day), refunded if creation fails. "לא היום" before creating uses no call.

## Which day gets which challenge
| Day | Challenge |
|---|---|
| Home day: the day before the trip's first day (rule below) | A readiness task at home, tied to the trip. No place, no map, **no location request**. |
| First flight day | A task in the airport terminal, labelled with the departure airport (from the flight item). **No location request.** |
| Ordinary day of the trip | A real nearby place (Google Places, ≤ 1 km walk) with a task; or a "kind of place" with a Maps search when nothing real is found. Start point: today's plan item (chosen at random) or "לידנו עכשיו" (phone location, asked only then, never stored). |
| Last flight day (a different day from the first flight) | A task in the terminal at the airport that flight leaves from. **No location request.** |
| Connection flight days | Ordinary days. |
| Outside those days | No card. |

**The home-day rule:** the home day is the day before the trip's first day. The first day is the first flight's day when that flight is on or before the trip start, otherwise the trip start. With no flights, it is the day before the trip start. Example, תאילנד 2027: 6 January home, 7 January airport (TLV), 26 January airport (BKK).

## Screens
1. **Today card:** minimal, title and two buttons only, **"יוצרים אתגר"** and **"לא היום"**. No instructions on it. States after that: offered / accepted ("לאתגר") / done ("האתגר של היום בוצע") / skipped ("אין אתגר היום").
2. **"ליד איפה?"** (ordinary days) or a short home/airport screen, then **create**.
3. **Offer:** kind, title, task, place with distance and walk time and "המקום נבדק ב-Google Maps", safety line, "מקבלים את האתגר" / "לא היום".
4. **Challenge page** (explanation lives here, after accept): directions (Google Maps, walking) when there is a place, the task, "צילום תמונה" / "צילום וידאו", "ביצענו!" enabled only after media.
5. **Done:** winner animation, media, count "N בוצעו מתוך M ימים" (before the trip starts, just "אתגר אחד בוצע"). **Game page:** today's state + "האתגרים שביצענו" (thumbnails, tap for full screen). After the trip, "מבט לאחור" shows a link to them if any were done.

## Rules to verify
- One challenge per day; a second phone gets the same one (no second AI call); a phone arriving mid-creation waits.
- Expiry at midnight (trip/device time); no place or title repeats on a trip.
- Taste challenges always carry "מבוגר מאשר את האוכל לפני שטועמים".
- Photos upload at once. Videos: up to **50 MB and about 60 s**; wait ("ממתין להעלאה") only when the browser reports cellular or data-saver; on iPhone Safari the type is unknown, so a video uploads as soon as online (expected, not a defect).
- The phone's location must never appear in the trip data.
- No challenge, safety line or note mentions daylight or a time of day (owner decision, 22 December). Challenges created before `1.4-c80ca54f` keep their old text.
- Today never suggests האתגר היומי as the free-day game.

## Test trip
**Updated 22 December:** the trip below was deleted by the owner. Current test trips are in `QA_SUMMARY_FOR_QA_1_4_ROUND2.md`. The description is kept as an example of how to set one up.

**"QA אתגר יומי"** (Israel only, 21 Dec 2026 – 4 Jan 2027, hotel "QA מלון תל אביב" at Dizengoff 99). One challenge per day on it, so for repeat runs change the trip dates (day before / flight days) or use a new QA trip. It has two flights: outbound LY087 `TLV → BKK` on 22 Dec 22:20 (airport task on 22 Dec; the flight is after the trip start, so the first day is 21 Dec and the home day is 20 Dec) and return LY084 `BKK → TLV` on 4 Jan 16:30 (final airport task). It also has two old QA flights dated 10 and 16 Dec, outside the trip: they are ignored on purpose. **Never use תאילנד 2027 or אתונה - יולי 2027.** The Thailand plan is: 6 Jan home, 7 Jan airport (TLV), 23 Jan ordinary, 26 Jan airport (BKK).

## Known limits and judgement calls
- The browser pane has no camera and cannot register the service worker: real camera, native video, offline behaviour and cellular waiting need a phone.
- The airport name comes from the flight's saved location/airport; with no location the card text says just "שדה התעופה".
- The card sits under the first Today block; on a busy day it may be below the fold.
- The history list also shows under the done screen, so the "N בוצעו" line can appear twice there.
- Not yet covered live: kind-of-place screen, two phones at once, midnight expiry.

## Report back
Per checklist number: pass / fail / not run, with a screenshot (crop the top bar; no family email addresses in any note) and the build id.
