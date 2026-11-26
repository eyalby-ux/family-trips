# Beta 0.9.4.1 — QA round 3 — summary for the QA agent

**Build to test:** **`0.9.4.1-3bfe2f83`** on https://qa--familytripz.netlify.app (Settings → אודות shows `0.9.4.1`). `qa` only; Production runs `0.9.4-5b5524bd` and must not be touched or promoted. Round 2 tested `0.9.4.1-e0329cea` and passed all eight checks (`QA_RESULTS_0_9_4_1_ROUND2.md`). Nothing else changed in this build. **Do not run git in the checkout.**

## What changed since round 2
| Id | Built as | Where to look |
|---|---|---|
| **P94.1-P4** | The **"N טיסות"** and **"N מלונות"** counts at the top of the טיול view are now buttons: "N טיסות" opens the flights in מרכז הטיול, "N מלונות" opens the hotels there. The **"N חופשיים"** count is not a button. Tapping a **hotel segment** of the strip still opens that hotel's page (unchanged). | טיול view of the 14- and 40-day trips |
| **W1** | The strip heading "לינות" is now **"לינה"** (singular). Only that heading changed; the week view's "N לינות" count and the legend's "לינה" are as before. | the card above the calendar |

## Already checked by the developer on `qa` (desktop page, 14-day trip)
The heading reads "לינה"; the tiles are `BUTTON` (flights), `BUTTON` (hotels) and a plain `SPAN` (free days); "4 טיסות" opened the flights list with 4 rows and "3 מלונות" the hotels list with 3 rows, and ציר הזמן came back to the טיול view each time. Please still do it on the phone.

## To test on the phone
1. **P4, flights:** tap "N טיסות". מרכז הטיול opens on the flights list; the number of flights listed matches the count on the tile (14-day trip: 4; 40-day trip: 5). Go back to ציר הזמן and check the view is as you left it.
2. **P4, hotels:** tap "N מלונות". The hotels list opens; the count matches (14-day: 3; 40-day: 5).
3. **P4, free days:** tapping "N חופשיים" does nothing.
4. **Tap comfort:** the two tiles are easy to hit with a thumb and look the same as before (no new border or background).
5. **Hotel segments unchanged:** tap a hotel segment of the strip; it opens that hotel's page, not מרכז הטיול. **Please also tap the short Pai segment** (40-day trip, 30 Nov – 2 Dec), which round 2 did not confirm on its own.
6. **W1:** the strip heading reads "לינה".
7. **Regression:** one quick pass of the round 2 items (the swipe in יום, שבוע and חודש, the month arrows, the header and strip wording) and the round 1 views.

## Also please note
The device and browser used for the swipe check in round 2 were not recorded; please give them for check 7. Open from the earlier rounds and not part of this build: the activity is one generic amber chip (Phase A), and there is no travel time.

## About the test trips
Today is 26 Nov: the **5-day trip ends today** (use the 14- and 40-day ones); the 14-day trip ends 1 Dec and the 40-day trip 19 Dec. The "next" card shows later items only while there are some left today. The branch is unpushed; Production is untouched.

## Report back
For each numbered item: pass or fail, the build string, the device and browser, and for a failure the exact steps and a screenshot. List any Hebrew wording you would change.
