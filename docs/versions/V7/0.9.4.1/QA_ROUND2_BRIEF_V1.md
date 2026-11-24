# Beta 0.9.4.1 — QA round 2 — summary for the QA agent

**Build to test:** **`0.9.4.1-e0329cea`** on https://qa--familytripz.netlify.app (Settings → אודות shows `0.9.4.1`). `qa` only; Production runs `0.9.4-5b5524bd` and must not be touched or promoted. Round 1 tested `0.9.4.1-3a81ac41`; its results are in `QA_RESULTS_0_9_4_1_TIMELINE_ROUND_V1.md`. Same test trips as before (`QA_TEST_TRIPS_SUMMARY_V1.md`): "QA ציר זמן · 5 / 14 / 40 ימים" and the empty future one. **Do not run git in the checkout.**

## What changed since round 1 (and where it came from)
| Id | Built as | Where to look |
|---|---|---|
| **P94.1-P1** | Each **hotel segment** of the לינות strip opens that hotel's page; the **dashed rental lane** opens the rental. A grey "no hotel" segment has nothing to open. The 26 px segments have a 44 px tap area. | טיול view, 14- and 40-day trips |
| **P94.1-P3** | **Swipe** in יום, שבוע, חודש and in טיול when the trip pages by month (the 40-day trip). It works like the tickets: the content **follows the finger**, a release past about a third of the width **slides on** (180 ms) and the next one slides in from the other side, a shorter drag **snaps back** (160 ms), a mostly vertical drag is ignored, and at the first or last day / week / month it **resists** and snaps back. **Dragging right goes forward** (next day, week or month), dragging left goes back — the reading direction, as in the tickets (this reverses what the round-1 request said). **Only the activities move** (the night card and timeline in יום, the rows in שבוע, the grid in חודש); the day / week / month title and the week strip **stay and just change** on release. With "reduce motion" on there is no animation. A one-calendar trip in טיול (the 5- and 14-day trips) has nothing to swipe to. | all four views |
| **P94.1-F1** | An enabled arrow has a visible grey disc; a disabled one is bare and light (30%). | week and month arrows |
| **P94.1-F2** | The month arrows **stop at the trip's first and last month** (back disabled in November on the 40-day trip, forward disabled in December), in טיול and חודש. | 40-day trip |
| **P94.1-F3** | The static **"היום" button** at the top of the timeline header is **removed**, and so is the **"היום · {hotel} · עוד N ימים"** line of the strip. The strip is now only the big line — "יום 15 מתוך 40", "הטיול מתחיל בעוד N ימים" / "הטיול מתחיל מחר", or "הטיול הסתיים" — and the three counts. The green "היום" pill inside the **day** view's own date header stays. | header and strip, every view |
| **P94.1-F4** | The timeline header no longer repeats the trip name; it shows the dates only. | header |
| Observations | A very short hotel segment shows **no clipped letter** (its title is on the button); a short segment's caption under the bar shows **dates only**, a very short one nothing; the **tonight marker** is a small dot on the bar's top edge and covers no label. | strip on the 40-day trip |

The draft wording "עוד יום אחד" and "היום האחרון" (open point O5) went away with the strip line; the "before" and "after" sentences are unchanged.

## To test on the phone
1. **Swipe feel (the main item).** In **יום**, **שבוע** and **חודש** (40-day trip, also טיול there): drag the content right and left slowly and quickly. Does it follow your finger smoothly, slide on and settle without a jump (the right-swipe jump of the previous build was a sideways page overflow, now clipped), and snap back on a short drag? Is the **direction** what you expect (right = forward)? Does only the activities part move, with the title above it staying still? Vertical scrolling must always work, also when you start the touch on a card or a row. At the first and last day / week / month the view should resist and come back. Report the device and browser.
2. **Taps while swiping:** a tap on a day cell, a row, a hotel segment or a card still opens it; a swipe never opens one by accident.
3. **P1:** tap each hotel segment and the rental lane on the 40-day trip; check the page that opens is the right item; check the very short segment (Pai, 30 Nov–2 Dec) is still easy to hit and has no letter.
4. **F2:** month arrows on the 40-day trip in טיול and חודש (the swipe also stops at the ends).
5. **F1:** can you tell an enabled arrow from a disabled one at a glance?
6. **F3/F4:** the header has no "היום" button and no trip name; the strip has only the big line and the counts; on the empty future trip it reads "הטיול מתחיל בעוד N ימים"; on the old QA Test Trip it reads "הטיול הסתיים".
7. **Strip labels** on the 40-day trip: nothing cut mid-letter, the tonight dot hides no text.
8. **Regression:** the checks of round 1 (one-glance, colours, next-up card, day and week views, "לכל הטיול" sheet, 360 px width, Today and the other pages) still pass.

## Known limits, do not report as new
Phase A only (one generic amber chip for an activity; no travel time). The swipe was only tried by the developer with simulated drags in a desktop page. The test trips' dates include today only until 26 Nov (5 days), 1 Dec (14) and 19 Dec (40); today's items were set for the evening of 24 Nov, so the "next" card now shows later items. The branch is unpushed; Production is untouched.

## Report back
For each numbered item: pass or fail, the build string, the device and browser, and for a failure the exact steps (which view, which trip, fast or slow drag) and a screenshot or a short screen recording. List any Hebrew wording you would change.
