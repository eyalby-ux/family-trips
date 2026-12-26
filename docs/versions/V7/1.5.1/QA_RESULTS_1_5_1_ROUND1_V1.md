# 1.5.1: QA results, round 1 (for the development agent)

**Date:** 26 December 2026. **Build:** `1.5.1-229bc8d4` on qa (commit `229bc8d`).
**Browser result:** both changes work. No must-fix finding.
**Still open:** a short phone check. Do not promote before it and the Product Owner's approval.
QA changed no code.

## Today, at 390x844 on "QA סרטון סיכום" (dates simulated, test items added)
| Day | Order on Today | Result |
|---|---|---|
| 6 days before | Countdown, packing; no challenge card | Pass |
| Day before | Challenge, "הטיול מתחיל מחר" with the flight and its check-in button, packing | Pass |
| Day before, with a flight that evening | That flight, challenge, "הבא בתור", packing | Pass |
| First flight day, a later flight in the plan | Today's flight, challenge, "הבא בתור" | Pass |
| Day with a plan, a flight tomorrow | Today's plan, challenge, "הבא בתור" with check-in | Pass |
| Same day, plan finished | Challenge, "הבא בתור", finished items | Pass |
| Free day, an item later in the trip | Challenge, "הבא בתור", suggested game | Pass |
| Flight today, nothing later | Flight block, challenge under it, as in 1.5 | Pass |

One challenge card each time, and no sideways overflow.

Card states next to a later item: not created, done and "לא היום" look right. Offered and accepted were not opened live; in the code they use the same row as done.

## Long link in "הערות"
A 296-character link without spaces wraps inside the card: page width 390 of 390, note inside the card's edges.

## Also checked
Functions 401 unsigned; signed in after a reload; the summary video card is still on the ended trip.

## Finding 1, low, older than 1.5.1 (not approved)
The question after "לא היום" reads "לא אפשר ליצור אתגר נוסף היום". It should be "אי אפשר ליצור אתגר נוסף היום".

## QA trip
The test items and the check-in link were removed. 20 December stays marked "לא היום" in the QA trip.

## Phone check still to do
Version, the note with the long link, Today on a trip in progress.
