# Beta 0.9.5 — Expense Tracking, Phase 1 — QA brief

**Build to test:** **`0.9.5-8ce1bf6d`** on https://qa--familytripz.netlify.app (Settings → אודות shows `0.9.5`). `qa` only; Production runs `0.9.4.1-3bfe2f83` and must not be touched or promoted. **Do not run git in the checkout.** Read first: `IMPLEMENTATION_REPORT_V1.md` (what was built and the choices made) and the design files in this folder (`MOCKUP_EXPENSE_ENTRY_AND_SETTINGS_V2`, `MOCKUP_EXPENSE_TRACKING_DASHBOARD_V1`, scope `V5`). **This is the first time anyone opens these screens live** (the developer verified them by rendering tests only), so please also report anything that simply looks wrong.

## What the feature is
Seeing what a trip cost — not splitting or settling up. (1) A **"הוצאה"** tile in the "+" menu opens a quick form. (2) **Settings → מטבעות ושערי חליפין** holds one rate per currency (`1 THB = X ₪`). (3) **Trip Center → עלות הטיול** shows the total in ₪ with the original amounts under it, grouped by תחום / משתתף / יום, each group expandable to its entries. (4) A **Transport item** now shows its price like an Activity does.

## Test data
Use a trip with **at least four participants** and some items. The "טיול דמו · תאילנד" trip has five participants and activities and transport items (add prices to a couple of them first, by editing their details or with a Smart Import, so the item-sourced rows exist). For the "אני" default, **a participant's e-mail must equal the e-mail you are signed in with**; also test once with **no matching participant**. Test the two roles: the Owner and an **Editor**.

## To test on the phone
1. **Currency settings.** Settings → "מטבעות ושערי חליפין" (it sits after "משתתפים", and an Editor sees it too). The home currency ₪ is listed as "קבוע". Add THB with a rate (for example 0.1), then USD; change a rate and leave the field; delete a currency that nothing uses. Try a rate of 0 or a bad code: an inline error, nothing saved.
2. **"+" → "הוצאה".** The tile is next to "משימה". Check the field order against the mockup: סכום and מטבע, "קשר לפריט (אופציונלי)", תחום, תאריך, תיאור, "מי שילם", "עבור מי", שמירה. Save a plain expense (a taxi, THB 200, תחבורה): it saves and the form closes.
3. **"מי שילם".** With a matching participant it defaults to **"אני"**. Switch to "נבחרים": the picker appears; with no match there is no default, the picker is open and **שמירה is disabled** until one is ticked. "עבור מי": "כולם" (default) or "נבחרים".
4. **Linking.** "+ בחירת פריט מהטיול" opens a list of the trip's items by type; pick the hotel: the **תחום locks to "לינה"** with "נקבע אוטומטית מהפריט המקושר" and the description fills with the hotel's title (still editable). **What you had typed (amount, date, who paid) must still be there after the picker closes.** The ✕ on the item chip unlinks it. Closing the picker (the X) returns to the form without linking.
5. **עלות הטיול.** Trip Center has a new tile showing the running total (₪…). It opens the dashboard: the hero total, the actual amounts per currency under it, and the switcher. In **תחום**: folded rows with a fill proportional to the biggest group; tap a row: it expands in place and lists every entry (item prices of Activity and Transport, expenses, and linked expenses) with its own amount, and the original currency with "≈ ₪…" under it. A currency with no rate shows "ללא שער" and is left out of the total, which says "לא כולל N סכומים במטבע ללא שער".
6. **משתתף.** "כולם (משותף)" first, then each participant with a **flat list**, each row tagged with its domain; an expense for only some people appears under each of them with "משותף ל־N", so the groups need not add up to the hero total. **יום.** "יום 1…" from the trip's first day, "לפני הטיול" at the top and "אחרי הטיול" at the bottom for costs outside the dates.
7. **Edit and delete.** Tap a freestanding expense row: the same form, filled in, titled "עריכת הוצאה", with "מחיקת ההוצאה" (a confirm). Tap an **item-sourced** row: the item's own page opens.
8. **Guards.** A **currency used by an expense cannot be deleted** (a greyed bin with an explanation). A **participant named on an expense cannot be deleted** (Settings → משתתפים: the bin is blocked, "השבתה" still works). **Delete a linked item**: the expense stays, shows as unlinked with its own label and does not break the dashboard.
9. **Transport price.** Open a Transport item that has a price: "פרטים נוספים" (inside "כרטיסים ומסמכים") shows one "מחיר" row, like an Activity's. A transport item with no price shows no row.
10. **Sync.** Add an expense on one device: it appears on a second device of the same trip; add one **offline** and reconnect: it syncs. An Editor can add expenses and change a currency rate.
11. **Erase.** "מחיקת נתוני הטיול" (Owner) removes the expenses and the currency list; the trip itself stays.
12. **Regression.** The "+" menu's other tiles, the task form, "קישור מסמך לפריט" (it now shares its list with the expense picker), the timeline view and its flights and hotels count buttons, Trip Center's other tiles, the participants page.

## Please judge
The **look** of the dashboard against the approved mockup (the fill, the open row, the hero), and the **Hebrew wording** (the list is in section "§9 point 5" of the implementation report): the tile, the hints, the empty state, the "ללא שער" notes.

## Known limits, do not report as new
Hotel, Flight, Insurance and Restaurant have no price field of their own yet (Phase 2); their costs go in through an expense, optionally linked. No settling up, no live exchange rate, no per-expense historical rate. Sort order inside a group is chronological with no cap. A subset expense counts at full amount under each covered participant (a decision, section §9 point 1). The branch is unpushed; Production is untouched.

## Report back
For each numbered item: pass or fail, the build string, the device and browser, the role (Owner or Editor) and, for a failure, the exact steps and a screenshot. List any Hebrew wording you would change.
