# 0.9.4.1 — QA results and requests for the Development Agent (timeline redesign)

Date: 2026-11-24. Build tested: `0.9.4.1-3a81ac41` on `qa` (not promoted). Trips used: "QA ציר זמן · 5 ימים", "· 14 ימים", "· 40 ימים" (the PO's own Thailand trip is not used for QA). Full log: `PO_DECISIONS_0_9_4_1.md` (same folder).

## Passed on the phone

- Build check: Settings → אודות shows `0.9.4.1-3a81ac41`.
- Item 1, one-glance (14-day trip, Samsung 26): the whole calendar and the לינות strip are visible; the page scrolls a little to reach all of it, which the PO accepted. The calendar itself does not need its own scroll.
- Next-up card: "הדבר הבא · היום 22:00 · מסאז' תאילנדי", countdown, "לכל הטיול · 1". Tapping it opens the day view on the activity (PO: as built is fine).
- Item 2, colours: activity (amber) and food (red) are distinct; flight (blue), stay (indigo) and shopping (magenta) are distinct in week view; the legend is consistent.
- Item 3, today strip (day view, 24 Nov): "יום שלישי, 24 בנובמבר", "יום 7 מתוך 14" with the "היום" badge, "לינה הלילה: Chiang Mai Villa · לילה 3 מ־5".
- Item 4, day view: stay line, done items with check marks, next item with countdown and "ניווט" / "פרטים"; upcoming states clear.
- Item 5, week view (14-day trip): header "שבוע 2 · 22–28 בנובמבר", summary line, rows בוקר / צהריים / ערב, "+2" on overflow, dashed empty slots, today highlighted. Week header range on the first week reads correctly on the phone.
- Item 5, arrows on the first week: the previous-week arrow is disabled and the next-week arrow is enabled (correct). The difference is small (see P94.1-F1).
- Item 6, view rules: 5-day trip shows only "יום" and "טיול" (no week view); 14-day trip shows the week view; 40-day trip shows all four views (טיול, חודש, שבוע, יום); month view opens on November 2026 with trip days tinted and past days greyed.
- Item 7, "לכל הטיול" sheet: opens with its title, the close (X) button and the insurance item; closes correctly.
- Item 7, motion: switching views and days is smooth; nothing jumps or flickers.
- Item 7, 360px: no sideways scroll or cut-off text in the timeline views or the sheet.
- Item 7, regression: Today, an item page, a documents page and the bottom navigation open and look as before.

## Change requests to build

1. **P94.1-P1 — hotel bar and rental lane open their page.** Tapping a hotel segment in the לינות strip opens that hotel's page. Tapping the dashed rental lane also opens its page (PO, 2026-11-24 21:45). Not built on `3a81ac41`.
2. **P94.1-P3 — swipe between days and weeks.** In day view, swipe right/left moves to the previous/next day. In week view, swipe right/left moves to the previous/next week. Not built on `3a81ac41`; the swipe check is pending until it is built.

## Findings

- **P94.1-F1 (Low) — arrow contrast.** The disabled arrow looks almost the same as the enabled one. The enabled arrow should be bolder, or the disabled one lighter. Behaviour is correct (in RTL the right arrow is previous week, the left arrow is next week).
- **P94.1-F2 (Medium) — month arrows ignore the trip range.** In month view the previous-month arrow is enabled in the trip's first month (November on the 40-day trip, which starts 10 Nov), and it moves to October. The forward arrow also goes past the trip's end (19 Dec); the PO reached 2027. Both arrows must respect the trip's range: back disabled in the first month, forward disabled in the last month. The week view already does this correctly.
- **P94.1-F3 (Low) — today display identical in all views.** The today pill ("היום · עוד 25 ימים · יום 15 מתוך 40") stays the same in טיול, חודש, שבוע and יום. Check against the spec whether it should change per view.
- **P94.1-F4 (Low) — duplicate trip name in the timeline header.** The trip name repeats the page header ("QA ציר זמן · 40 ימים · 10 בנובמבר – 19 בדצמבר 2026"). Remove the duplicate in the timeline header.

## Observations for the developer (not findings yet)

- Trip-level calendar, 24 Nov on the 5-day trip: two icon chips plus "+3". The spec says at most 3 chip slots followed by "+N"; confirm the chip count against the spec.
- Lodging bar on the 40-day trip: the short "P." segment shows only one letter; the tonight marker covers part of the "Chiang M…" label; some date labels such as "2–8…" are cut off.
- Week header on the first week shows "21–15 בנובמבר" in the screenshot; on the phone it reads correctly (not a finding).

## Not yet tested

- Swipe between weeks and between days (P94.1-P3): waiting for the build.
- P94.1-P1 (taps open the page): waiting for the build.

## Round status

Items 1–7 of the timeline brief are covered. Open items are the two change requests and the four findings above; the next QA round needs a new build.
