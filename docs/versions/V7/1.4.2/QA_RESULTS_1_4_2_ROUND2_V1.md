# 1.4.2 (flight check-in): QA results, round 2 (for the development agent)

**Date:** 25 December 2026. **Build:** `1.4.2-3c600c22` on qa.
**Browser result:** finding 1 is fixed. Nothing found that must be fixed before promotion. One low finding is open. The phone check passed 6/6. **QA passes 1.4.2 on qa.**
QA changed no code.

## Finding 1: fixed
| Check (dates simulated) | Result |
|---|---|
| Return: taxi 05:30, flight 09:00 the next day | Taxi, then the flight with its button: pass |
| Outbound: train 09:00, flight 13:00 the next day | Countdown shows the train, then "13:00 · טיסה LY081" with its button: pass |
| Two flights with links the next day | Two cards, each with its own link: pass |
| The day before has three plans of its own (08:00, 12:00, 15:00, 20:30) | Button shown each time: pass |
| The flight is the first item the next day | Shown once: pass |
| Two days before | No button: pass |

## Open, low
### 2. No button the day before an overnight return that lands after the trip's end date
**Steps:** trip 10-17 January, flight 17 January 22:00 to 18 January 04:00 with a link, nothing else on the 17th. Today on 16 January shows "אין תכניות להיום." with no flight and no button. On 17 January the button is there.
**Cause:** the flight counts as outside the trip dates, so `upNextItem()` returns nothing and `upNextLine()`, which adds tomorrow's flights, is never called. Leaving such items out of "הבא בתור" is existing behaviour.
**Why low:** saving such a flight already warns that it is outside the trip dates, and setting the trip's end to the landing date should avoid it (from the code, not tested).
**Suggestion:** show tomorrow's flights with a link even when there is no next item. The Product Owner decides when.

## Rechecked on this build: pass
Flight day, flight without a link, copy (clipboard simulated), offline (simulated), clearing and re-adding a link, no sideways scroll at 390 px.

Smart Import and link validation were tested in round 1 on `e360c1ff`; their code did not change.

## Not checked
A real airline confirmation in Smart Import. Which phone models were used was not recorded.

## Test data
"QA 1.4.2" (10-17 January) and "QA 1.4.2 טלפון" (25-28 December, for the phone check). Both are QA's.

## Phone check (Product Owner, 25 December, build `1.4.2-3c600c22`): 6/6 pass
1. Right build and trip after closing and reopening the app
2. Today: buttons on today's flight and on tomorrow's flight below the taxi
3. The link opens, and the app is still on Today afterwards
4. The booking number is copied and pasted exactly
5. Airplane mode: grey buttons with "צריך חיבור לאינטרנט"; they work again when online
6. A changed check-in link appears on a second device

Promotion is the Product Owner's decision (deadline 3 January). Rollback: 1.4.1, deploy `6b2e2758a36593a1417b474a`.
