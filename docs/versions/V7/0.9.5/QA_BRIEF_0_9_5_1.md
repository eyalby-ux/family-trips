# Beta 0.9.5.1 — QA brief (round 2, the small changes)

**Build to test:** **`0.9.5.1-8f962894`** on https://qa--familytripz.netlify.app (Settings → אודות shows `0.9.5.1`). `qa` only; Production runs `0.9.4.1-3bfe2f83` and must not be touched or promoted. **Do not run git in the checkout.** Read first: `IMPLEMENTATION_REPORT_0_9_5_1.md` (this folder). C5, C6 and C7 are **not** in this build.

## Trips
- **"טיול דמו · תאילנד"** (5 participants): the ferry "מעבורת לקו פנגן" has a price (350 THB); the other Transport items have none.
- **"QA ציר זמן · 45 ימים"** (4 participants, 10 Jan – 23 Feb 2027): a Transport item "רכבת בנגקוק–צ׳יאנג מאי" with a price entered as `79,90` USD, and expenses in every domain, before and after the trip. Use it for the month view as well.

## To test (phone, 375 px wide if you can)
1. **C8 — Transport price.** Open a Transport item → "עריכה": a "מחיר" group (amount and currency) sits after "הזמנה". Type 120 and choose a currency: save; the item page shows a "מחיר" row under "פרטים נוספים" (open the row); the **עלות הטיול** dashboard lists it as an item-sourced row in "תחבורה". Edit it again: the value and the currency are filled in. **Clear the amount**: the row disappears and the cost goes. Try `0`, `-5` and `abc`: an error "כתבו מחיר גדול מאפס." and nothing is saved. Type `79,90`: it is read as 79.90, not 7,990. Add a **new** Transport item from "+" → "ידני" with a price; switch the type to Activity and back while the form is open: what you typed stays. An Activity, Hotel or Flight form has **no** price field; the Smart Import review form has none either.
2. **C9.** Trip Center → עלות הטיול: the **"הוצאה חדשה"** button's text is centred, the plus sits at the edge. Check it at 320, 375 and 430 px.
3. **C10.** The bottom nav reads היום · ציר הזמן · + · מרכז הטיול · **משחקים**. Games opens the games page and stays lit inside a game; "אריזה" is no longer in the nav. Trip Center's "ציוד" tile still opens Packing, and Trip Center is lit while you are in it.
4. **C11.** On **היום**, the quick-access row has **משימות · קניות · אריזה**; "אריזה" opens Packing. At 375 px the three links stay inside the card (they wrap under "גישה מהירה" if they do not fit); no sideways scroll.
5. **Regression.** The expense form and dashboard from round 1, the item pages of the other types, the timeline, the "+" menu.

## Please judge
The **look** of the new "מחיר" group on the form and the Hebrew label; the wrap of the quick row on a narrow phone.

## Known limits, do not report as new
A Transport price already in a Smart Import **note** is not read into the price field (type it); Hotel, Flight, Insurance, Restaurant and Activity have no editable price (Phase 2). C5–C7 are not built. A late active participant turns earlier "everyone" expenses into subset ones (see the report). "אורח בדיקה" on the demo trip is inactive on purpose.

## Report back
For each numbered item: pass or fail, the build string, the device and browser, the role (Owner or Editor) and, for a failure, the exact steps and a screenshot.
