# 1.4.1: QA results, round 1 (for the development agent)

**Date:** 25 December 2026. **Build:** `1.4.1-febe6cc1` on qa. **Production deadline:** 30 December.
**Browser result:** one finding to fix before promotion (1), one recommended with it (2), three low (3-5). The phone check is still open.
No code was changed by QA. Fixes need the Product Owner's approval.

## Must fix before promotion
### 1. A hotel can replace the flight as "הדבר הראשון בטיול" (medium)
**Steps:** trip 10-17 January, flight on 10 January at 13:00. Add a hotel with the add form and leave its start as offered (first trip day, 12:00). Open Today.
**Expected:** the flight. **Actual:** the hotel, "10 בינו׳ · 12:00". Seen on qa in "QA 1.4.1 א".
**Cause:** `countdownModel()` takes the earliest `startAt`. 12:00 is the add form's default (`manualCreateDefaults`). From reading the code, not tested on screen: imports with no time also store 12:00, marked `dateMeta.startPrecision:'date'`, which the card ignores, so it would also show 12:00 as a real time.
**Why now:** the countdown is the main thing on Today until the trip. Any trip with a hotel stored at 12:00 on the day of an afternoon flight is affected. QA did not open the Thailand trip, so whether it is affected is unknown.
**Suggestion:** when the first day has a flight, a hotel that day must not come before it. A real earlier item, such as a train to the airport, may. Careful with `startPrecision`: transport imports set `'date'` even when a time was read.

## Recommended in the same build
### 2. Items of a deactivated participant keep the list from ever finishing (low to medium)
**Steps:** assign an item only to one participant, deactivate them ("השבתה"), pack everything else.
**Actual:** "נארזו 5 מתוך 6" while every row says "הכול ארוז". Packing does not show the missing item either, so it can't be found or packed without reactivating the person.
**This answers the handover's question:** not acceptable as is. **Suggestion:** leave out of X and Y the items assigned only to participants who are not "בטיול". The kickoff says "all packing items of the trip", so this needs the Product Owner's OK.

## Low, can wait
3. **An item dated after the trip can be "the first thing in the trip".** With nothing inside the dates, an item on 27 December 2027 showed as "27 בדצמ׳ · 10:00" for a trip on 27 December 2026, without the year. `countdownModel()` has no upper date limit; "הבא בתור" in 1.4 skipped such items.
4. **A participant with no items shows "הכול ארוז" and a full green bar** although nothing was added for them. This follows the kickoff; "אין פריטים" would be clearer.
5. **No gap** between an item dated today and the countdown card under it (390 px).

## Passed
| Check | How |
|---|---|
| Daily Challenge days unchanged by `departureDay()` | Old and new `challengeDay()` compared 168,000 times on random trips: 0 differences, with home, outbound and return days all covered |
| 16, 3, 2 and 1 days before; 23:59 and 00:01 around the first day; flight day before and after take-off; day after; ended trip | qa, browser clock shifted |
| Flight the evening before: countdown to it, first day is the flight day | qa |
| No dates (as 1.4), no flight, no items, no participants | qa |
| Empty packing list; everything packed | qa |
| Row counts, an item for two people, tap on every row opens that person | qa |
| Item dated today before the trip still shows on top; insurance and contacts skipped (unit test) | qa / `release-1-4-1.mjs` 9 of 9 |
| Long participant name (cut with "…") and long item title (three lines), no sideways scroll at 390 px | qa |
| Tap on the countdown item | qa |
| Three functions unsigned | 401 |

The full `npm run check` was not run by QA; `release-1-3` and `release-1-4` need installed packages and did not run in the QA copy.

## Not checked
- Any phone, and offline opening (the QA browser has no service worker).

## Before promoting
Promote the tested 1.4.1 qa deploy, not a build of `version/V7`: that branch already contains 1.5.

## Test data
QA created "QA 1.4.1 א" and "QA 1.4.1 ב" and will use them for the retest. "QA אריזה" and "QA סרטון סיכום" were only viewed.
