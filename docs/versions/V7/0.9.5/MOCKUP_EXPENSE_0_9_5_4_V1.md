# Mockup 0.9.5.4 — participant balances and marking transfers as done

Companion to `MOCKUP_EXPENSE_0_9_5_4_V1.html` (open it in a browser). Exported from the Product Owner's design canvas
"סימון העברה כבוצעה", 2026-12-02. Decisions: `EXPENSE_TRACKING_0_9_5_2_DECISIONS_V1.md`, 11–17.

**Sample trip:** dinner ₪300 paid by אייל and דנה for all four; a taxi ₪40.1 paid by נועה for herself; a night
train THB 1,400 with no payer (rate 0.11, ≈ ₪154). Balances before any transfer: אייל +₪75, דנה +₪75, נועה −₪75,
יוסי −₪75. Suggested: נועה → אייל ₪75, יוסי → דנה ₪75.

| # | Frame | Shows |
|---|---|---|
| 1 | נועה before | Terracotta balance card, −₪75, "סמנו כהועבר" on "לאייל ₪75"; "העברות" empty |
| 2 | Marking sheet | From/to fixed; amount prefilled ₪75, editable; currency; date today; "העברה אינה הוצאה" |
| 3 | נועה after | Neutral card ₪0 "מסודר"; working "שולם − חלק בהוצאות + הועבר = ₪0"; the transfer under "העברות" |
| 4 | יוסי, partial | ₪50 of ₪75 marked; −₪25 still suggested "לדנה ₪25" |
| 5 | אייל before | Green card +₪75, "סמנו כהתקבל" on "מנועה ₪75" |
| 6 | Edit transfer | Same sheet titled "עריכת העברה", amount changed to ₪70, "מחיקה" inside |
| 7 | משתתף view (C20) | Each row's bar is the balance from a centre line, after both transfers: אייל ₪0 (line only), דנה +₪25 (green, right), נועה ₪0, יוסי −₪25 (terracotta, left); the amount written under the bar; the big figure is still "שולם"; no bar on "ללא משלם" |

Not drawn: receipts (C6) and Smart Import's Transport price (C19); the kickoff specifies them in words.
Wording is gender-neutral throughout ("חלק בהוצאות", "שולם", "הועבר").
