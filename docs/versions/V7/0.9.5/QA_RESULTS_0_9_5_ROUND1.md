# 0.9.5 — QA round 1 results and requests for the Development Agent (expense tracking, phase 1)

Date: 2026-11-30. Build tested: `0.9.5-8ce1bf6d` on `qa` (not promoted; Production runs `0.9.4.1-3bfe2f83`). Brief: `docs/versions/V7/0.9.5/QA_BRIEF_V1.md`. Full log: `PO_DECISIONS_0_9_5.md` (same folder). Test trips: "טיול דמו · תאילנד" (brief's trip) and the QA trip where the imported items sit (see item 9).

## Result

Items 1–8, 10, 11 and 12 pass. Item 9 (Transport price) fails against the brief. Item 6 (משתתף view) is on hold for change request C5.

## Results by item

| # | Check | Result |
|---|---|---|
| — | Build check: Settings → אודות shows `0.9.5-8ce1bf6d` | PASS |
| 1 | Currency settings: home ₪ "קבוע"; the page sits after "משתתפים"; rate change kept after leaving the field and after re-entering Settings; rate 0 rejected with an error, nothing saved; bad code rejected (3 letters); unused currency deleted | PASS |
| 2 | "+" → "הוצאה": tile in the "הוספה" sheet (it sits on its own row under "ידני", as intended); form field order as the brief; a plain expense saves, lists on the dashboard, and the form closes | PASS |
| 3 | Payer: "אני" default with a match; picker with no match; שמירה disabled until a payer is ticked | PASS (the "no match" case is consistent with the screenshot; the PO did not run it separately) |
| 4 | Linking to an item (picker, תחום lock, description, unlink) | Not reported |
| 5 | עלות הטיול dashboard: hero total, per-currency line, folded rows, expanded entries with domain tags and "≈ ₪"; the arithmetic reconciles; the rate applies | PASS. The "ללא שער" case and the look against the mockup are not yet checked. |
| 6 | משתתף view: "כולם (משותף)" first; flat per-person list; יום view labels from the trip's first day; "לפני הטיול" and "אחרי הטיול" groups | "לפני/אחרי" and יום PASS. The משתתף view is ON HOLD for C5 (see below). |
| 7 | Edit and delete: freestanding expense opens "עריכת הוצאה" with "מחיקת ההוצאה"; delete works; an item-sourced row opens the expense form (PO-accepted, not the item page) | PASS |
| 8 | Guards: a currency used by an expense cannot be deleted (greyed bin); a participant named on an expense cannot be deleted ("לא ניתן למחוק (11 שיוכים)"); "השבתה" and "הפעלה" work; a participant with zero links can be deleted | PASS. The explanation text on the greyed bin is not confirmed. |
| 9 | Transport price: a Transport item with a price shows an "מחיר" row | FAIL (finding candidate, severity pending). See below. |
| 10 | Sync: an expense on one device appears on a second; an offline expense syncs after reconnect; an Editor can add an expense and change a rate | PASS |
| 11 | Erase: "מחיקת נתוני הטיול" removes the expenses (total ₪0, empty state) | PASS |
| 12 | Regression: the "+" menu's tiles, the task form, "קישור מסמך לפריט", the timeline and its count buttons, Trip Center's other tiles, the participants page | PASS (as a general result) |

## Finding

- **Item 9: no "מחיר" row for Transport items.** A Transport item with a price keeps it only in its free-text notes ("Amount: 79,90 €" on a DB ticket; "Amount: 162,50 €" on a Stena Line ferry). No "מחיר" row appears under "פרטים נוספים". The brief expects that row, as an Activity and an attraction show it. The attraction's "מחיר" row (75.00 ILS) does display. Severity pending from the PO.

## Change requests to build

1. **C5 — משתתף view by payer.** The main view groups by who paid, showing how much each person paid, plus the expenses each person is for. A dedicated page gives the full detail. A shared expense counts under each payer and under each beneficiary. Item 6's משתתף check is held until this build.
2. **C6 — receipt on the expense form.** Attach a receipt by camera, or pick a file or picture.
3. **C7 — the item links to its expense.** The item page (Activity or Transport) shows the linked expense.
4. **C8 — price field on the Transport item.** A Transport item can carry an editable price, as well as expenses. Today a price only comes from Smart Import and cannot be edited. (Severity pending.)
5. **C9 — centre the label.** The text "הוצאה חדשה" is not centred inside its button; centre the label (the button is fine).
6. **C10 — navigation.** Games replaces "אריזה" (packing) in the bottom navigation.
7. **C11 — quick-access row.** "אריזה" is added to the היום quick-access row, beside "קניות" and "משימות".

## Requests for QA trip data (for the next round)

Please prepare the following on the QA account, so the next round can start without setup:

1. **A trip with at least 4 participants, with an Owner and an Editor who can sign in** (the brief tests both roles).
2. **A Transport item with a price in its notes (Smart Import)** and **one without**, for item 9 and for the price-row check after the fix.
3. **A payer who has only shared expenses** (the case where a person paid for everyone and has no expense of their own in the per-person list), for the C5 check.
4. **Expenses in every domain** (לינה, טיסות, אוכל, תחבורה, קניות, אחר), with at least one linked to an item and one freestanding, and one currency with no rate ("ללא שער") for the dashboard's "ללא שער" note.
5. **Expenses before the trip and after the trip** ("לפני הטיול" and "אחרי הטיול" groups), so both groups can be tested.
6. **A currency used by an expense** and **one used by none**, for the greyed-bin check, and **a participant with zero links**, for the deletion check.
7. **A trip of 40 days or more** for the month view, with a participant set as in item 1.

## Not yet checked

- Item 4 (linking to an item, the picker, the ✕ unlink) and the "ללא שער" note.
- The explanation text on the greyed currency bin.
- The look of the dashboard against the mockup and the Hebrew wording (the PO to judge).

## Round status

Round 1 is complete except for item 9 (finding severity pending) and the held משתתף view. The next QA round needs a build with the change requests C5–C11 and the trip data above.
