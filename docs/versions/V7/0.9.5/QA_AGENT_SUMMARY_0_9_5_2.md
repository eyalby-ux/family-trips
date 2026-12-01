# Beta 0.9.5.2 — summary for the QA Agent

**Build to test:** **`0.9.5.2-552260d2`** on https://qa--familytripz.netlify.app (Settings → אודות shows `0.9.5.2`; if the title still says `0.9.5.1`, unregister the service worker and clear the cache, then reload). `qa` only. Production runs `0.9.4.1-3bfe2f83`: **do not touch or promote it**. **Do not run git in the checkout.** The full test steps are in `QA_BRIEF_0_9_5_2.md`; this page is the short version, with the numbers to expect.

## What changed since 0.9.5.1
Four corrections and a help line, display only (no data, rules or schema change):
- **C13** amounts show at most one decimal and no trailing ".0" (`₪2,880`, `THB 1,200`, `₪315.1`). Rounding is for display only, so a group's rows can differ from its total by 0.1 (accepted).
- **C14** hotel check-in and check-out days are half-tinted in the **טיול** and **חודש** calendars: check-in = the **left** half, check-out = the **right** half, a change-over day shows both. The week and day views are unchanged. The rounded end cells of 0.9.4.1 are gone.
- **C5** the **משתתף** mode of עלות הטיול is now by **who paid**, with a **person page**.
- **C7** an **"עלויות" card on every item page**, with a button that opens an expense already linked to the item.
- The expense form says "כולם = מי שבטיול עכשיו" under "עבור מי".
Also on this build (not part of 0.9.5.2, QA the look only): the Product Owner's UI polish — counts on the Trip Center tiles ("אין פריטים" / "פריט אחד" / "N פריטים"), a Hebrew status badge in the header, a compact header, time before provider on item rows, the quick row wrapping on a phone.
**Not in this build:** receipts (C6, version 0.9.5.3), price fields for Flight, Hotel, Insurance, Restaurant and Attraction (Phase 2).

## Where to test, and what you should see (figures as of 2026-12-01; a changed rate or a new expense changes them)
**"QA ציר זמן · 45 ימים"** (10 Jan – 23 Feb 2027; THB 0.11, USD 3.6): hero **₪6,929.1** (Trip Center tile the same).
- **משתתף** (עלות הטיול): דני שולם **₪1,813** · עבור **₪1,748.8**; מיכל **₪3,205** · **₪1,715.8**; נועה **₪1,506** · **₪1,748.8**; איתי **₪27.5** · **₪1,715.8**; **מאור · לא פעיל** שולם **₪90** · עבור **₪0**; then the grey **ללא משלם · מחירי פריטים ₪287.6**. The paid amounts plus ללא משלם add up to the hero. The flights (₪3,200, paid by דני and מיכל) count ₪1,600 under each payer; "ארוחות בשוק" is for דני and נועה only.
- **A person page** (tap מיכל): שולם ₪3,205 · עבור ₪1,715.8; the flight row reads `₪1,600 · מתוך ₪3,200 · יחד עם דני`; a for-row of the train reads `≈ ₪71.9 · מתוך $79.9 · מחיר הפריט · משותף ל־4`. Back returns to עלות הטיול **still in משתתף**; the Trip Center tab stays lit.
- **Calendar** (ציר זמן → חודש → ינואר 2027): **10 Jan** left half tinted; **20 Jan** right half Bangkok (blue), left half Chiang Mai (purple); **19 and 21 Jan** whole; **5 Feb** a change-over (Chiang Mai → Samui); **23 Feb** (the last day) right half only. The 20 Jan cell reads "…, יציאה ממלון Bangkok Riverside, כניסה למלון Chiang Mai Villa".
- **Item card** (תחבורה → "רכבת בנגקוק–צ׳יאנג מאי"): מחיר הפריט **$79.9**; הוצאות מקושרות: שדרוג למיטה תחתונה, THB 300, "שולם ע״י דני"; סה״כ לפריט **THB 300 · $79.9**; the button opens a form with the domain locked and the description pre-filled.
**"טיול דמו · תאילנד"**: hero **₪9,061**; משתתף: דני ₪5,766, מיכל ₪1,878, נועה ₪700, איתי ₪162, סבתא רות ₪30, **אורח בדיקה · לא פעיל** ₪60 (a two-payer meal with דני), ללא משלם ₪465. Hotel change-overs on 22 and 27 Nov. The ferry has a price (THB 350). The demo trip also has a few duplicate expenses left by scripted test runs (not product behaviour).

## Checks to run (details and wording in the brief)
1. C13 on the tile, hero, groups, rows and "≈ ₪…"; rates, the typed amount and an item's "מחיר" text are **not** rounded.
2. C14 as above, in **both** טיול and חודש; the week and day views unchanged; a rental car not tinted; the aria-label with a screen reader.
3. C5: the order, the sums, equal shares for several payers and for the covered, no "כולם (משותף)", an inactive payer listed and an inactive person with nothing not, the person page, "ללא משלם" opening the item prices only, a row opening the expense or the item, back keeping the mode. תחום and יום unchanged.
4. C7: the card on a Transport item, a hotel (no price row), an Activity, and an item with nothing (only the button); the button's pre-linked form; saving returns to the item page with the new row.
5. The help line; regression (the expense form, currency settings, Transport's price field, nav and quick row, item pages, the other Trip Center tiles).

## Known limits, do not report as new
- An inactive payer shows **"עבור ₪0"** when the expense was for "everyone" (everyone = the participants active now).
- Adding an active participant later still turns earlier "everyone" expenses into subset ones (decided; only the help line was added).
- "סה״כ לפריט" appears only with two or more costs on the item.
- The half cells use the app's own 9 % tint of each hotel's colour, not the mockup's solid pastels.
- The Editor role has **not** been tested and no Editor account exists yet (it needs a real second sign-in). The week and day views and a real phone were not checked by the developer.
- A priced Activity or Transport item and a linked expense for the same payment count twice (two labels on the card, by decision).

## Please judge
The look of the משתתף rows and person page (mockup frames A, B), the half-tint cells and their band ends (frame C), the costs card (frame D), and **all new Hebrew**: "שולם", "עבור", "ללא משלם", "מחירי פריטים", "לא פעיל", "לא כולל … ללא שער", "מתוך", "יחד עם", "עלויות", "הוצאות מקושרות", "סה״כ לפריט", "+ הוסיפו הוצאה לפריט", "אין הוצאות.", "כולם = מי שבטיול עכשיו".

## Report back
Per numbered check: pass or fail, the build string, the device and browser, the role (Owner or Editor) and, for a failure, the exact steps and a screenshot. List every Hebrew wording you would change. Record any change request with a number (the last was C14; the next is C15).
