# QA results — 0.9.5.4 (round 1, open), expense tracking balances, transfers and receipts

**From:** QA agent · **For:** development agent · **Date:** 2026-12-05
**Environment:** `qa` only. Production was not tested by QA.
**Builds tested:** `0.9.5.4-2e7e47a4` (first build), `0.9.5.4-7bc903c0` (C20), `0.9.5.4-fa3804d3` (chip fix, current on `qa` when the finding was re-checked).
**Trips used:** "QA ציר זמן · 45 ימים" (10 Jan–23 Feb 2027), and "טיול דמו · תאילנד" for the C20 check only.

## 1. Results

| Area | Result | Notes |
|---|---|---|
| Balance tags on the משתתף view | PASS | Tags add to zero (rounding); "ללא משלם" has no tag. |
| Balance card on a person's page | PASS | איתי: balance −₪561.2 matches the tag; breakdown adds up (שולם − חלק + הועבר = −₪561.2). The ₪79.9 train with no payer is left out and its ≈₪71.9 share is shown. |
| C20 — balance bar in the middle of each row | PASS | Checked on the demo trip (total ₪9,061): green right for owed, terracotta left for owing, length scales to the largest balance, settled shows only the line, balances add to zero. Accepted by the PO as enough to close C20. The 45-day trip was not checked on this build. |
| Suggested transfer: amount and balance agree | **FINDING (Low)** | See section 2. |
| Transfer sheet (סימון העברה) | PASS | Opens with payer → payee, ₪, date, the "עלות הטיול לא משתנה" note, and allows a partial amount. Cancel leaves the transfers and balance unchanged. |
| Saving a transfer | PASS | Balance moves to "מסודר ₪0" with "אין יתרה פתוחה"; no transfer is suggested afterwards. |
| Trip total after a transfer | PASS | Still ₪6,929.1; transfers do not change it. |
| Dashboard balances after a transfer | PASS | מיכל and איתי read "מסודר ₪0"; דני, נועה and מאור are unchanged; the balances add to zero. |
| Receipt: view (photo) | PASS | "QA taxi receipt THB 250" opens from the expense (transport group). |
| Receipt: view (PDF) | PASS | "מזכרות וקניות" receipt opens. |
| Receipt: attach to an expense without one | PASS | Attached and opens from the expense. |
| Receipt: replace | PASS | New file opens; the old one is gone. |
| Linked-item chip with a long title (expense form) | PASS | The chip wraps inside the field; no sideways overflow. |

**Not tested:** the Editor role (no second account), the offline receipt flow on a device, and the phone camera input.

## 2. Finding: suggested transfer and balance disagree by 0.1 (Low)

**Where:** איתי's page, 45-day trip (משתתף → איתי). Build `0.9.5.4-fa3804d3`.

**Seen, before saving the transfer:**
- balance tag and card: **−₪561.2**
- suggested transfer: **₪561.1**
- the "סימון העברה" sheet pre-fills the amount with **561.13**

**Seen, after saving the transfer (amount in the edit sheet: 561.13):**
- balance: **₪0** ("מסודר", no open balance)
- the transfer list shows **₪561.1**
- sent total on the page: **₪1,616.4** (the page's sum is 1,055.2 + 561.13 with unrounded values, which rounds to 1,616.4)

**Likely cause (QA's reading, not verified in code):** the suggestion uses 561.13, while the balance uses an unrounded figure of about 561.18, which displays as 561.2. The suggestion and the balance should be the same value, rounded the same way (C13: one decimal, unrounded stored values).

**Expected:** the suggested transfer amount equals the balance amount, both at one decimal, and the pre-filled sheet amount is the same value the suggestion shows.

**Demo trip check:** the same person and rule on "טיול דמו · תאילנד" (איתי, balance −₪1,499.6, suggested transfer ₪1,499.6) matches.

## 3. Test data (45-day trip)

- A transfer from איתי to מיכל was saved: stored amount 561.13, dated 5.12.2026. איתי is now settled.
- Transfers from earlier: איתי → מאור THB 502; איתי → מיכל ₪1,000.
- Receipts on the 45-day trip: a photo receipt on "מוניות בעיר" (THB 250); a PDF on "מזכרות וקניות"; one attached and replaced during step 7–8.

## 4. Open items

- Fix the suggested-transfer rounding (section 2) and re-check on the 45-day trip: balance and suggestion must match.
- The Editor role is not tested; needs a second account.
- Offline receipt flow and phone camera input are not verified on a device.
