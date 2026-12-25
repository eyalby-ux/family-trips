# 1.4.2 (flight check-in): QA results, round 1 (for the development agent)

**Date:** 25 December 2026. **Build:** `1.4.2-e360c1ff` on qa. **Production deadline:** 3 January.
**Browser result:** one finding to fix before promotion. Everything else tested passes. The phone check is still open.
QA changed no code. The fix needs the Product Owner's approval.

## Must fix before promotion
### 1. The check-in button is missing the day before when something comes before the flight (medium)
**Steps (trip 10-17 January, both flights have a link):**
- Return: flight 17 January 09:00 and a taxi at 05:30 the same day. Today on 16 January shows "הבא בתור · מחר · 05:30 · מונית לשדה" and **no check-in button**.
- Outbound: flight 10 January 13:00 and a train at 09:00. Today on 9 January shows the train in the countdown and **no check-in button**.

**Expected:** the button is on Today the day before every flight that has a link.
**Cause:** `upNextLine()` and the countdown's `extra(first)` add the block only when the first item of the next day is the flight.
**Why it matters:** the day before is when check-in is usually done, and a ride to the airport before the flight is common. The button is still in the flight details and in the Timeline day view.
**Suggestion:** the day before, show the block for each of tomorrow's flights with a link, with the flight's name when it is not the item already shown.

## Passed
| Check | Result |
|---|---|
| Day before, when the flight is the next item: in the countdown (outbound) and under "הבא בתור" (return) | Pass |
| Two days before: no button | Pass |
| Flight day before and after take-off; also when the flight is not the leading card | Pass |
| Timeline day view; flight details | Pass |
| Flight without a link: no button anywhere on Today | Pass |
| Address without `https://` gets it; `http://`, `javascript:`, plain text and `https://nodot` are refused and the text is kept | Pass |
| Link kept after a reload; clearing it removes the button, also after a reload | Pass |
| Offline: greyed, "צריך חיבור לאינטרנט"; the button returns when online (simulated) | Pass |
| "העתקה" passes the exact booking number and shows "מספר ההזמנה הועתק" (clipboard simulated) | Pass |
| Smart Import, made-up PDF with a labelled check-in link: exact link read, saved with the item | Pass |
| Smart Import, made-up PDF with only "manage booking" and "terms" links: field empty | Pass |
| 1.4.1 Today: countdown, packing list, first day, day after, ended trip, Daily Challenge card | Pass |
| No sideways scroll at 390 px | Pass |

## Not checked
- On a phone: the site opening in a new tab, real copy and paste, sync to a second phone, offline from the home screen.
- A real airline confirmation in Smart Import.

## Test data
QA created "QA 1.4.2" (10-17 January) and keeps it for the retest. "QA אריזה" was only viewed.
