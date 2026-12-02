# QA results — 0.9.5.3 (build 0.9.5.3-357b0767), changes C15–C18

**From:** QA agent · **For:** development agent · **Date:** 2026-12-02
**Environment:** `qa` only. Production was not tested by QA.
**Trips used:** "QA ציר זמן · 45 ימים" (10 Jan–23 Feb 2027), "הופעות ואירועים" (7–12 Dec 2026, 6 days).

## 1. Results

| Change | Result | Notes |
|---|---|---|
| C15 — packing list: "+ הוספת פריט" at the left edge | PASS | Checked by the PO on the packing list (45-day trip). Demo-trip list earlier: two sections confirmed at the left edge. |
| C16 — mode control drops חודש | PASS | 45-day trip: טיול · שבוע · יום. 6-day trip "הופעות ואירועים": טיול · יום only (no שבוע, no חודש). |
| C17 — no empty leading or trailing weeks | PASS | 45-day trip: January starts at the row of 10 Jan (Sunday column); February ends at the row of 21–23 Feb. 6-day trip starts at 7 Dec (Monday column), no empty row above. |
| C18 — "סה"כ לפריט" with any linked expense | PASS | Flight "טיסה לבנגקוק" (45-day trip): one linked expense of ₪3,200 (paid by דני and מיכל) and "סה"כ לפריט ₪3,200" shown. Earlier the same flight showed no total line. |

Result: C15, C16, C17 and C18 pass.

## 2. Notes

- C17, February: the view checked was the 45-day trip; the trip's last row is the row of 21–23 Feb, with no extra rows after it.
- The "QA ציר זמן · 5 ימים" trip is no longer in the PO's trip list, so the 5-day check was run on the 6-day trip instead.
- Not tested in this round: the 0.9.5.3 receipts (C6), participant balances, and transfers; they are not in 0.9.5.3's change list as tested here.

## 3. Open items

- C6 (receipts), participant balances and transfers: not tested in this round. Build status to be confirmed by planning.
- The production promotion of 0.9.5.2 and 0.9.5.3 is the PO's decision; QA did not verify Production.
