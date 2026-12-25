# 1.4.2 — flight check-in: implementation report (2026-12-25)

- Branch `dev/1-4-2-flight-checkin` (from `dev/1-4-1-today-packing`); commits `7bfcc58`, `e360c1f` plus this documentation.
- On qa only: build `1.4.2-e360c1ff`, Netlify deploy `6b2e2b9bb0fb056b3c3da1de`. Not on Production, not pushed.
- Rollback after a promotion: restore the 1.4.1 deploy `6b2e2758a36593a1417b474a`.

## What was built
- Optional flight field `checkinUrl` (add, edit, review, details). https only; a bare address gets `https://`; anything else is refused with the usual link message and the form keeps what was typed. No migration, no rules change.
- "צ׳ק-אין" button, only for a flight with a valid link: Today the day before (under "next in line", or inside the countdown card before the trip), Today on the flight day, Timeline day view, flight details. Offline it is disabled: "צריך חיבור לאינטרנט".
- Booking number with "העתקה" next to it.
- Smart Import reads the link only when the source shows it.

## Where it differs from the design
- On the flight day the button sits under the card's action row, not beside the tickets button.
- Every flight card on Today with a link gets the button, not only the leading one.
- Timeline: the button is in the day view. The week and trip views have no flight rows.
- Flight details show the address as text; it is edited in the edit form.

## Checked
- `npm run check` exit 0, including `tests/release-1-4-2.mjs` (9 tests).
- qa: 8 of 8 compared files identical to the build; the three functions answer 401 unsigned.
- qa browser, trip "QA אריזה", dates simulated: `http` address refused, `https` saved and still there after reload; the four places; no booking number; long airline name; offline state. Screenshots 01–04 are from `7bfcc587`, 05 from `e360c1ff` (only the details page changed between them).

## Not checked
- Copying: the browser pane denies clipboard writes, so only the failure message was seen. Needs a phone.
- Opening the link, Smart Import with a real confirmation, sync to a second phone, iPhone and Android.

## Update: QA round 1, finding 1 (approved by the Product Owner, 2026-12-25)
- The day before, the button shows for every flight of tomorrow with a link, also when another item comes first. This replaces the kickoff's "only while in next in line".
- Commit `3c600c2`; on qa as `1.4.2-3c600c22`, deploy `6b2e35c1deb0f636c002775c`. This is now the build to promote.
- Checked: `npm run check` exit 0; 8 of 8 files identical; functions 401; both of QA's cases viewed in "QA 1.4.2" (dates simulated, nothing edited).
- Not checked: on a phone.

## Promotion (approved by the Product Owner, 2026-12-25)
- Production: `1.4.2-3c600c22`, deploy `6b2e35c1deb0f636c002775c` (the tested qa deploy, not rebuilt).
- After promotion: 8 of 8 compared files identical to qa; the three functions answer 401 unsigned.
- Rollback: restore the 1.4.1 deploy `6b2e2758a36593a1417b474a`.
- Open: QA finding 2 (overnight return landing after the trip's end date), low.
