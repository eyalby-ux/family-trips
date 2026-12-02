# QA results — 0.9.5.2 (build 0.9.5.2-552260d2), expense tracking round 3

**From:** QA agent · **For:** development agent · **Date:** 2026-12-02
**Trip used:** "QA ציר זמן · 45 ימים" (10 Jan–23 Feb 2027), PO's account on qa
**Sign-off:** PO decisions as recorded below.

## 1. Results

| Area | Result | Notes |
|---|---|---|
| Build check | PASS | 0.9.5.2-552260d2 |
| C13 one decimal | PASS | Totals show one decimal; no trailing .0 |
| C5 payer view (משתתף) | PASS | Rows by payer; person page; back arrow; row opens item/expense |
| C14 half-day tint | PASS | January (PO confirmed); February checked: 23 Feb right half only, 5 Feb change-over (Samui pink left / Chiang Mai purple right) |
| C7 "עלויות" card on items | PASS | Train (price + link + total), Samui hotel (2 links, total $800), flight (1 link), attraction "מקלט פילים" (1 link, and 0 links), restaurant and insurance with nothing (button only), hotel with nothing (button only) |
| Help line under "עבור מי" | PASS | "כולם = מי שבטיול עכשיו" |
| Regression: dashboard תחום | PASS | Hero ₪6,929.1; groups match |
| Regression: dashboard משתתף | PASS | All six rows match expected |
| Regression: dashboard יום | PASS | Hero unchanged; "לפני הטיול" top, "אחרי הטיול" bottom |
| Regression: currency settings | PASS | ₪ home "קבוע"; THB 0.11; USD 3.6; greyed bins for in-use currencies |
| Regression: Transport price (C8) | PASS | Item edit shows the price group with USD 79.9 saved, above "מיקום וקשר" |
| Regression: bottom nav and Trip Center tiles | PASS | Tile counts match trip items |
| Regression: timeline week view | PASS | Blocks in the right columns |
| Regression: timeline day view | PASS | Order, times, free-time gap, lodging strip |
| Regression: expense form field order | PASS | סכום, מטבע, קשר לפריט, תחום, תאריך, תיאור, מי שילם, עבור מי, שמירה |

Not tested: Editor role (no second account set up).

## 2. Change requests and decisions

- **C5 (built in 0.9.5.2):** payer-based משתתף view; person page; shared expenses count under each payer and each beneficiary. PASS.
- **C7 (built in 0.9.5.2):** item "עלויות" card. PASS.
- **C13 (built in 0.9.5.2):** one decimal everywhere. PASS.
- **C14 (built in 0.9.5.2):** half-day tint for check-in and check-out days. PASS.
- **C15 — packing button:** move the "add a new item" button to the left side of the packing list. Logged in round 0.9.5.2 as held; the PO has now made it active. To build in the next build.
- **C16 — drop the month view:** PO decision: yes. To build in the next build.
- **C17 — remove empty leading weeks:** when a trip starts mid-month, the calendar should start the first row at the trip's first day (for example, 10 Jan directly under Sunday). PO decision: yes. To build in the next build.
- **C18 — "סה"כ לפריט" line:** PO decision: show the total whenever an item has at least one linked expense (today it appears only with a price or 2+ links). To build in the next build.
- **C6 — one receipt per expense:** not in 0.9.5.2; planned for 0.9.5.3, pending planning confirmation.

## 3. Open items

- Price placement: confirm that the Transport price field is where Smart Import puts a price (PO to confirm).
- "Everyone" quirk ("כולם = מי שבטיול עכשיו"): the developer calls it by design; PO intent still to be confirmed.
- Editor role: not tested; needs a second account.
- Commit of the QA results file in the repo: PO to decide.
- Phase 2 limits (known): no price field on Flight, Hotel, Insurance, Restaurant, Attraction; the price row appears only when set.

## 4. Test data notes

- Insurance "sdfbdf" and restaurant "ndfb" were test items that the PO erased after testing; tile counts are correct now.
- The erase test emptied "QA מחיקת נתונים · בדיקה".
- Duplicate expenses on the demo trip from earlier scripted runs.
