# Release 1.4.1 — Implementation report (25 December 2026)

**Build on qa:** `1.4.1-be59b5a` (deploy `6b2e2758a36593a1417b474a`).
**Production:** unchanged, `1.4-6552d8c4`. **Rollback:** restore deploy `6b2aead16b3705745aa902cd`.

## Branch and commits
`dev/1-4-1-today-packing`, branched from `6552d8c` (the code on Production). No `1.5` code is in it.
- `f9ea776` the change and its tests
- `af69eeb` green bars, as in the mockup
- this report, the checklist and the screenshots
- `febe6cc` the countdown (added by the Product Owner, 25 December, after the kickoff)

Then merged into `version/V7` (the `1.5` line), with version `1.5` kept.

## What changed
- `src/today-packing.js` (new): the counts and the block.
- `todayView()`: the block is added, and the game suggestion is hidden while it shows. `release-1-3.mjs` lists this as an approved change and keeps the hash.
- `src/daily-challenge.js`: the "first day" rule moved into `departureDay()`, used by both the Daily Challenge and this block. Same behaviour.
- A tap on a row opens Packing on that participant.
- Old tests that accepted only two-part versions now accept `1.4.1`.

## Countdown before the trip (Product Owner addition)
Design: https://claude.ai/artifact/TC9nf6CFDkfz8bLupkRL9C
Before the trip's first day, a card replaces "אין תכניות להיום" and "הבא בתור": "הטיול בעוד X ימים" / "הטיול מתחיל מחרתיים" / "הטיול מתחיל מחר", and the trip's first item (a tap opens it). Insurance and contacts are never the first item. With no items, the countdown alone. None on the first day or after.
Checked on qa with the trip "QA אריזה": 16 days (real date), two days, one day, the first day and the day after (clock shifted), and the tap. Screenshot `screenshots/countdown_16_days.jpg`.

## Planning default to confirm
No packing items at all: "עדיין אין פריטים באריזה" with "לרשימת האריזה", and no game suggestion.

## Checked
- `npm run check` exit 0; `tests/release-1-4-1.mjs` 9/9.
- qa: 12 files identical to the build, three functions 401 unsigned, Production not changed.
- On qa, QA trip "QA סרטון סיכום", with the browser's clock shifted (trip dates not edited): before the trip, first flight day, everything packed, the day after, a tap on a participant row and on "משותף". Screenshots in `screenshots/` (top bar cropped).
- Test data added to that QA trip: four packing items with participants and one flight on 16 December. The items are left partly packed.

## Not checked
- Anything on a phone.
- The empty list and a flight on the evening before the trip on screen (unit tests only).
- A trip with no flight on screen (unit test only).

## QA round 1 fixes (`be59b5a`, approved by the Product Owner)
1. When the first day has a flight, a hotel that day is not "הדבר הראשון בטיול". An earlier train still is.
2. Items assigned only to people who are not "בטיול" are left out of X and Y. This changes the kickoff's "all packing items".
Unit tests added (11/11). Not fixed: findings 3-5, and an imported item with no time may still show "12:00" on the card.
Promote the tested qa deploy, not a build of `version/V7`, which already contains 1.5.

## Promotion (25 December 2026)
The Product Owner approved. `restoreSiteDeploy` of the tested qa deploy `6b2e2758a36593a1417b474a` (`1.4.1-be59b5a3`); no rebuild.
Checked: Netlify reports that deploy as published; 8 files identical between Production and qa; three functions 401 unsigned.
**Rollback:** restore `6b2aead16b3705745aa902cd` (`1.4-6552d8c4`).
