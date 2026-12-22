# QA phone checklist — Release 1.4 (האתגר היומי)

Build to test: **`1.4-33dc8061`** on https://qa--familytripz.netlify.app (see אודות). If אודות shows any other build, open qa online once, close it and reopen. Use a **QA trip in Israel whose dates include today**. Never use תאילנד 2027 or אתונה - יולי 2027. Each trip can create one challenge per day, so use a fresh day (or a fresh QA trip) for each numbered case below.

## A. Today card
1. Trip in progress, no challenge yet → under the first block of Today: a small card "האתגר היומי" with only two buttons, "יוצרים אתגר" and "לא היום". **No instructions or description on the card.**
2. Trip not started yet, and trip already ended → **no card**; the ended trip shows the 1.3 "היום אחרי הטיול" screen exactly as before.
3. Airplane mode → "יוצרים אתגר" is disabled and a one-line note says an internet connection is needed.

## B. "ליד איפה?" (frame 2)
4. Day with a plan item that has a place → "לפי התכנית של היום" is on; the list under it shows today's items.
5. Day without such an item → that option is disabled with an explanation, "לידנו עכשיו" is on.
6. "לידנו עכשיו" → the phone asks for location **only now**. Allow → challenge near you. 
7. Same, but **refuse** the permission → nothing is created, and the message fits the day. Today's plan has an item with a place: "לא קיבלנו גישה למיקום. אפשר לחפש לפי התכנית של היום." No such item: "לא קיבלנו גישה למיקום. אפשר לאפשר מיקום בהגדרות הטלפון ולנסות שוב." (it must not mention the plan).
8. Confirm in the trip data/Firebase that no coordinates were saved (only the place the challenge names).

## C. The offer (frame 3) and the challenge
9. Offer shows kind chip, Hebrew title and task, a real place with distance and walking time, "המקום נבדק ב-Google Maps", the safety line. A **taste** challenge shows "מבוגר מאשר את האוכל לפני שטועמים".
10. Check the place exists on Google Maps and is near you. Tap "איך מגיעים" → Google Maps opens with walking directions.
11. Force a **kind-of-place** challenge if possible (area with no results): shows a kind ("פארק") and the button opens a Maps search; no "נבדק ב-Google Maps" line.
12. "לא היום" on the offer → confirm → card says "אין אתגר היום · מחר מחכה לכם אתגר חדש"; you cannot create another that day. Also try "לא היום" on the Today card **before** creating.
13. "מקבלים את האתגר" → challenge page: directions, task + safety, "צילום תמונה", "צילום וידאו", "ביצענו!" **disabled** until media is added.
    **Fit (items 9 and 13):** the task, the safety line and the main buttons are on one screen without scrolling, on an ordinary day, the home day and both airport days. On a small phone (375 × 667) a very long task may scroll; the safety line and the buttons must still stay visible.

## D. Photo and video
14. "צילום תמונה" → rear camera opens, flip works, photo appears as a small preview, a tap opens it full screen; "ביצענו!" opens. Retake replaces it.
15. "צילום וידאו" ≈ 20–30 s → small preview, a tap opens it full screen and it plays; "ביצענו!" opens.
16. Video over 50 MB or longer than about a minute → refused with a clear Hebrew message.
17. **Cellular:** (Android/Chrome) video on cellular → "ממתין להעלאה"; it uploads when you reach Wi-Fi. **iPhone Safari:** the browser does not tell cellular from Wi-Fi, so the video uploads as soon as the phone is online — expected.
18. Photo/video taken offline stays on the phone and uploads when back online.

## E. Done
19. "ביצענו!" → winner animation, photo/video, place and time, "N בוצעו מתוך M ימים" (one challenge: "אתגר אחד בוצע מתוך M ימים"), "מחר מחכה לכם אתגר חדש". **Before the trip starts (the home day) the line reads "אתגר אחד בוצע", with no "מתוך"**: no trip day has passed yet. Card on Today: "האתגר של היום בוצע".
20. Games list: **האתגר היומי is the first tile**, subline shows today's status.
21. Game page: "האתגרים שביצענו" — thumbnail, title, place · kind, day/date. Tap → full-screen photo/video; close works. Days without a challenge are not listed.
22. After the trip ends: Today shows "מבט לאחור → האתגרים שביצענו (N)" only if at least one was done; it opens the game page.

## F. Two phones, expiry, repeats
23. Two family phones tap "יוצרים אתגר" at the same moment → both end with the **same** challenge; the quota is used once.
24. Accept a challenge and do not finish; after midnight it is gone from Today and a new one can be created.
25. Over several days, no place and no title repeats.
26. Daily AI quota: after the 10 shared daily calls the message says the quota is used up (and a failed challenge does not use a call).

## G. Home and airport days
**Items 27–29: the phone must never ask for location, and create must work with location refused.**

27. **The home day is the day before the trip's first day.** The first day is the first flight's day when that flight is on or before the trip start, otherwise the trip start. With no flights, it is the day before the trip start. Example, תאילנד 2027 (do not test on it): 6 January home, 7 January airport (TLV), 26 January airport (BKK).
    Trip starting tomorrow: today shows a card "משימת היערכות משפחתית, בבית"; create → a task about getting ready at home, **no place and no map button**; photo/video and "ביצענו!" as usual. The day before the home day: no card.
28. Day of the first flight: card "משימה משפחתית בשדה התעופה" with the departure airport name; the task is something to do in the terminal. A flight with no location shows just "שדה התעופה".
29. Day of the last flight (a different day from the first): card "המשימה האחרונה: בשדה התעופה, לפני החזרה", the airport it leaves from. A connection flight day is an ordinary day.
30. Each of these uses one of the 10 daily AI calls and is created once per day; "לא היום" before creating uses no call.

## H. Round 2 fixes (build `1.4-c80ca54f` or later)
- **Finding 6:** in "האתגרים שביצענו", a challenge done on the home day shows only the date, with no "יום 1". The trip's first day is "יום 1".
- **Finding 7:** with a photo on an accepted challenge, tap "צילום מחדש" and leave the camera with the phone's **Back** gesture. Open Bingo in the same trip and take a photo → the Bingo cell is found, and the challenge photo has not changed.
- **Finding 8:** on a day with no plans, Today's suggested game is never האתגר היומי, even when it is a favourite.
- **No daylight:** a newly created ordinary challenge and "ליד איפה?" do not mention "אור יום" or "שעות היום".

## I. Regression
31. Today on a trip in progress is unchanged apart from the card. Bingo camera still works (photo, flip). Imposter, 21 שאלות, other games open as before. Settings → אודות shows the new build.
