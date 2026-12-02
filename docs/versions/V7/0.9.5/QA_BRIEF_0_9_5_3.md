# Beta 0.9.5.3 — QA brief (C15–C18)

**Build to test:** **`0.9.5.3-357b0767`** on https://qa--familytripz.netlify.app (Settings → אודות shows `0.9.5.3`; if the title still says an older version, unregister the service worker, clear the cache and reload). `qa` only. **Production now runs `0.9.5.2-552260d2`** (promoted on 2026-12-02 after round 3) and must not be touched. **Do not run git in the checkout.** Read first: `IMPLEMENTATION_REPORT_0_9_5_3.md` (this folder). This is a small build: four corrections, display only.

## Trips
- **"QA ציר זמן · 45 ימים"** (10 Jan – 23 Feb 2027; Owner, and familytriptzs@gmail.com is an Editor). The Editor's earlier test changes were reverted: the hero is **₪6,929.1**, THB is 0.11.
- **"טיול דמו · תאילנד"** (18 Nov – 1 Dec 2026, 14 days). For a 7-day-or-shorter trip use or create one (טיול · יום only).

## To test (phone, 375 px if you can)
1. **C15 — packing.** Trip Center → "ציוד": each list's **"+ הוספת פריט"** is at the **left** edge of its card (same label, size and action). The **"+ קטגוריה"** button in the page head did not move. Settings → מטבעות ושערי חליפין: **"+ הוספת מטבע"** is still on the **right**.
2. **C16 — no month view.** ציר הזמן on the 45-day trip and on the demo trip: the mode control reads **טיול · שבוע · יום**; there is **no "חודש"**. A trip of 7 days or fewer shows **טיול · יום**. The 45-day trip's טיול view still pages by calendar month (the arrows and the swipe, with the stays strip and the next-item card).
3. **C17 — no empty weeks.** 45-day trip, טיול view: the **January** page starts with the row of **Sunday 10 Jan** (1–9 Jan are gone); the **February** page ends with the row **21–23 Feb** (28 Feb is gone). The weekday columns do not shift: 10 Jan sits under א׳; 1 Feb under ב׳. The month title and the arrows are as before (back disabled in January, forward disabled in February). A trip of up to four weeks (the demo trip) is unchanged. If a task or booking is dated before or after the trip, its row stays.
4. **C18 — "סה״כ לפריט".** An item page's "עלויות" card shows "סה״כ לפריט" whenever the item has **at least one linked expense**: the **flight** on the 45-day trip (one linked expense, no price: `₪3,200`) and the **train** (price + the THB 300 upgrade: `THB 300 · $79.9`). An Activity or Transport item with **only a price** shows the price row and **no** total. An item with nothing shows only "+ הוסיפו הוצאה לפריט".
5. **Regression.** The week and day views (the stripe, the half-tinted check-in and check-out cells in the trip view), the Today quick row, the packing lists' other controls, the expense dashboard.

## Please judge
Whether the packing button on the left reads well next to the list; whether the trip calendar without the empty leading and trailing rows looks right.

## Known limits, do not report as new
C6 (receipts), participant balances and marking a transfer as done are in `0.9.5.4`. The Editor role has been seen only for adding an expense, changing a rate and the blocked erase. An inactive payer shows "עבור ₪0" for "everyone" expenses; adding an active participant later turns earlier "everyone" expenses into subset ones (decided).

## Report back
For each numbered item: pass or fail, the build string, the device and browser, the role and, for a failure, the exact steps and a screenshot. Number new change requests from **C19**.
