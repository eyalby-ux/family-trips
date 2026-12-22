# Release 1.4 — summary for QA, round 2

**Build to test:** `1.4-6552d8c4` on **qa** (Settings › אודות shows it): adds the fixes for findings 9, 10 and 11. To retest: 9 with two tabs and sign-out from a second tab; 10 for the three mall places and a standalone one; 11 on an ordinary day and a home or airport day; a short regression of the challenge page and Bingo. Build from `6552d8c` to get this id.
**Not promoted.** Production runs 1.3. Deadline for promotion: **2 January 2027**; if QA is not clean by then, the Thailand trip stays on 1.3.
**Trips (updated 22 December, evening):** "QA אתגר יומי" and "QA אתגר יומי 2" were deleted by the owner. Never use תאילנד 2027 or אתונה - יולי 2027. Use:

| Trip | For |
|---|---|
| "QA טלפון א 22.12" (20–30 Dec) | Ordinary day, phones: 3, 6, 10, 14–18, 19, 21, 23, finding 7 |
| "QA טלפון ב בית 22.12" (23–30 Dec) | Home day on 22 Dec: 27 with location refused. On a later day move the trip start to the day after |
| "QA חצות 22.12" (20–30 Dec) | 24: accepted, not finished. Do not add a photo, finish or decline before midnight |
| "QA רגיל ב 22.12" (20–30 Dec) | 25: a new challenge each day |
| "QA בית ב 22.12" (23–30 Dec) | Finding 6: the history shows the home day without a number |

**AI calls:** 10 per account per UTC day, so the count resets at 02:00 Israel time. Run 26 last.
**Round 2 browser part is done:** results in `QA_RESULTS_1_4_ROUND2_V1.md`. What is left is in its "Not run" section.

## 1. Start now: these need real days
- **24** (a challenge not finished is gone after midnight) and **25** (no place or title repeats over several days). Start them on the first day the build is on qa.

## 2. What development did with your round 1 findings

| # | Your finding | Status | What to check |
|---|---|---|---|
| 1 (High) | Home and airport tasks ask for location | Fixed | **27, 28, 29** with location **refused** for the site: the phone never asks, and the challenge is created on the first try |
| 2 (Medium) | Offer and challenge page do not fit the screen | Fixed. On a very small phone the longest tasks still scroll; the safety line and buttons stay visible | Both pages on the home day, both airport days and an ordinary day (**9, 13, 27**): task, safety line and buttons at once, no scrolling. Also after adding a photo |
| 3 (Docs) | Two rules for the home day | One rule in all the docs; the code did not change | Checklist item 27 |
| 4 (Low) | Refused-location message points to a disabled option | Fixed | **7**, once on a day with a plan item that has a place and once without |
| 5 (Low) | No "מתוך M ימים" on the home day | Kept by decision | **19**: "אתגר אחד בוצע" before the trip, "מתוך M ימים" once it has started |

**Then item 23** (two phones at the same moment), now that create works on a home or airport day.

## 3. New on the challenge page (please check)
- The photo or video is a small preview; a tap opens it full screen, and a video plays there (**14, 15**).
- The directions button says "איך מגיעים" and still opens Google Maps with walking directions (**10**).
- If you already did a challenge on the trip, "האתגרים שביצענו" is under the page, so the page scrolls to the list. That is expected.

## 4. Still open from round 1
- **3** on a phone in airplane mode; **6, 10, 11, 16, 17, 18, 24, 25, 26**.
- **8** and **30** are checks of the saved records, not phone steps. They are waiting for someone with Firebase access.

## 5. How to report
Per checklist number: pass / fail / not run, with severity (High / Medium / Low), the device, the build id and a screenshot with the top bar cropped (no names or addresses).
