# QA results — 0.9.5.4 (round 1, closed 2026-12-05), expense tracking balances, transfers and receipts

**Round status: CLOSED 2026-12-05 (PO decision).** All checks run; the suggested-transfer rounding finding is closed (section 2). Editor role, phone camera and offline receipt flow were checked on 2026-12-05 and pass (section 1).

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

| Editor role: trip opens; "הוצאה חדשה" shown; "סמנו כהועבר" shown on נועה's page; attach a receipt to an expense | PASS | Checked on the 45-day trip with the second account (אייל בן יצחק, Editor). Trip total and category totals match the owner's view. |
| Phone camera input ("צילום") | PASS | Photo attached and opens from the expense. |
| Offline receipt flow | PASS | Receipt attached in airplane mode is kept on the device and marked to upload; after reconnecting it uploads and opens from the expense. |

**Not tested:** none for this round.

## 2. Finding: suggested transfer and balance disagree by 0.1 (Low)

**Status: CLOSED (2026-12-05, PO decision).** Re-checked on build `0.9.5.4-ab73044d` on the 45-day trip, נועה: balance −₪170.9, suggestions ₪136.1 (דני) and ₪34.8 (מאור) add up to ₪170.9, and the sheet pre-fills 136.13 (two decimals, accepted by the PO as the unrounded value). The original איתי case cannot be re-checked because that transfer is saved.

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

- Suggested-transfer rounding: closed (section 2).
- No other open items for this round. Production promotion of 0.9.5.4 is the PO's decision; QA did not promote.
- Category note (not a finding): the תחבורה group on the 45-day trip now holds 4 items (₪528.1), and "אחר" no longer appears. The PO accepted this change on 2026-12-05.
