# 1.4.1 — handover for the QA agent (25 December 2026)

## What to test
- **Branch:** `dev/1-4-1-today-packing` (from the Production code `6552d8c`). Change under test: `6552d8c..HEAD`.
- **On qa:** https://qa--familytripz.netlify.app, build `1.4.1-febe6cc` (אודות shows `1.4.1`).
- **Production:** `1.4-6552d8c4`, unchanged. Do not promote or deploy. Rollback target after promotion: deploy `6b2aead16b3705745aa902cd`.
- **Deadline:** the Product Owner wants it on Production by **30 December**. Report must-fix findings as early as you can.

## The change (Today only)
1. **Until the trip's first day (that day included):** the packing list replaces the game suggestion. "נארזו X מתוך Y", "משותף" first, then each participant marked "בטיול". A row counts only its own items. A tap opens Packing on that row. All packed: "הכול ארוז · Y מתוך Y" and one button. No items: "עדיין אין פריטים באריזה" and a link.
2. **Before the first day only:** a countdown card replaces "אין תכניות להיום" and "הבא בתור": "הטיול בעוד X ימים" / "מתחיל מחרתיים" / "מתחיל מחר", with the trip's first item. Insurance and contacts are never that item.
3. **First day** = the first flight's day when it is on or before the trip start, otherwise the trip start (`departureDay()`, the same rule as the Daily Challenge).

Spec: the kickoff and mockup in this folder (part 1); design https://claude.ai/artifact/TC9nf6CFDkfz8bLupkRL9C (part 2, added by the Product Owner after the kickoff).

## Code
`src/today-packing.js` (new), `todayView()` in `src/v5-app.js`, `departureDay()` in `src/daily-challenge.js` (moved out of `challengeDay`, meant to behave the same), `src/styles.css`. Tests: `tests/release-1-4-1.mjs`; `release-1-3.mjs` lists the Today changes as approved. `npm run check` exits 0. Many tests need LF line endings.

## Where to look hardest
- The Daily Challenge days (home, airport) are unchanged after the `departureDay` move.
- A flight the evening before the trip; a trip with no flight; a trip with no dates.
- Today with plan items before the trip (something dated today), and an ended trip.
- A participant removed or switched to not "בטיול" who still has items: counted in the total, no row, so "נארזו X מתוך Y" can include items that no row shows. Decide whether that is acceptable.
- Long participant names and long first-item titles at 390 px.
- Offline opening.

## Test data
- "QA אריזה": 10–17 January 2027, four participants, seven packing items (one packed), one flight on 10 January 13:00. Before-trip state on the real date.
- "QA סרטון סיכום": 16–25 December, for the first day, during and after (also used for 1.5 testing).
- To see another day, shift the browser's `Date` in the console, then tap another tab and back to היום. A reload clears it. Do not edit trip dates for this.

## Rules
- **Never test on or modify תאילנד 2027 or אתונה - יולי 2027.** qa and Production share the same data.
- No family email addresses in the repository, reports or screenshots (crop the top bar).

## Already checked by development (desktop browser, 375 px)
16 days, two days, one day, first flight day, day after, everything packed, taps on rows and on the first item, files identical, functions 401 unsigned.
**Not checked:** any phone; the empty list, a trip with no flight and an evening-before flight on screen (unit tests only).
