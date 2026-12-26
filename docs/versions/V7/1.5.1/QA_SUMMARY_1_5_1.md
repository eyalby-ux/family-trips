# 1.5.1: QA summary (2026-12-26)

- **Test this build:** `1.5.1-229bc8d4` on qa, deploy `6b2f79783fb4e6568605cc50`.
- **Production:** still `1.5-49c48a70`. Rollback for a 1.5.1 promotion would be deploy `6b2f695b3e4e7648c7059b56`.
- Requested by the Product Owner on 26 December, before the trip.

## Changes
1. Today: the daily challenge card sits above anything of a later day (the countdown before the trip, or "הבא בתור"). With neither, it stays where it was, under the first block. It is then inside the first block, not under it.
2. Item page: a long link in "הערות" wraps inside the card instead of widening the whole page (Product Owner's phone screenshot).

## To check
- The day before the trip: challenge, then "הטיול מתחיל מחר" and the flight with its check-in button.
- A flight on the evening before the trip, and a day in the trip with tomorrow's flight: today's plan, challenge, "הבא בתור".
- The challenge in each state (not created, offered, accepted, done, "לא היום"): it looks right as a card inside the first block.
- A note with a long link, on a phone: no sideways movement.

## Checked
- `npm run check` exit 0, with `tests/release-1-5-1.mjs`.
- 16 of 16 qa files identical; functions 401.
- On qa in the desktop pane, page clock set to 15 December on "QA סרטון סיכום": challenge above the countdown.

## Not checked
- The long note in a browser or on a phone (the style rule is in the built file).
- "הבא בתור" in a browser (unit test only). Anything on a phone.
