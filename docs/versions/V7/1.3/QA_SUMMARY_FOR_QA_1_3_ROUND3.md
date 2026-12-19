# Release 1.3 — summary for QA, round 3 (Imposter fixes)

**Build to test:** `1.3-7f6baacd` on **qa** (Settings › אודות shows it). If the app shows an older build: open qa online once, close it, reopen.
**Not promoted.** Production runs 1.2. Deadline for promotion: 31 December 2026.
**Not pushed yet:** these changes are committed locally and deployed to qa only.

## 1. Ready trip to test on
Use the QA trip **"טיול חדש" (10–16 Dec 2026)** — the same prepared trip as round 2 (see `QA_PHONE_CHECKLIST_1_3.md`, section 0). It has **4 participants**, enough for the Imposter (minimum 3). Never touch תאילנד 2027 or אתונה - יולי 2027, and leave the other "טיול חדש" (15 Dec–5 Jan) as is.

Notes about its state:
- The first Imposter game builds its word list from the trip (one of the day's smart actions, needs a connection). The trip already has a list, so you will normally not need it.
- A development test game may be left **in progress**. If the game page shows "יש משחק באמצע", either tap "להמשיך" or start a new game (the app asks to confirm, answer yes).
- The clue choice is stored on the game and development left it on **"בלי רמז"**. Set it yourself at the start of each case below.
- Phone portrait is what matters here. Test on the **Android phone where the button was cut off** and, if you can, on a second phone or a smaller window.

## 2. What changed (all in the Imposter)
| # | Your item | What was done |
|---|---|---|
| I-1 / I-2 (High) | "הסתרה והעברה ל…" and "אני …, הצגה" cut off by the bottom bar | Screens keep room under the content, the main button stays just above the bottom bar, a long word or name shrinks instead of pushing the button away |
| F-1 / F-2 | Optional clue | Setup has **"עם רמז"** (default) and **"בלי רמז"** with the two helper texts. Without a clue the imposter sees no word and no category. **The imposter never starts the round** (if the shuffle puts them first they swap with the second speaker). The reveal and result screens show no hint when none was given |
| F-3 | Title size | "המתחזה" is bigger and bold (32 px) on every Imposter screen |
| latest request | Screen text without a clue | The imposter's screen says only **"אתם המתחזה"** (large and bold) and under it **"נסו לגלות את המילה מהמילים של האחרים, ואל תיתפסו."** in larger type. No "בלי רמז" text there. Everything fits one screen |
| F-4, 16 | Chevron, 21 שאלות row | Already in the round 2 build; nothing new |

## 3. How to test
**A. Setup**
1. Games › המתחזה. The title "המתחזה" is clearly bigger and bold.
2. Under "כמה סבבים?" there is **"רמז למתחזה"** with "עם רמז" selected. The text reads "המתחזה רואה רמז (קטגוריה) או לא רואה כלום." Tap "בלי רמז": the same text adds "בלי רמז, המתחזה לא מתחיל את הסבב." Leave the game and come back: the choice is kept.
3. "איך משחקים" is one closed row with a chevron; the steps are inside it.

**B. With a clue (nothing should have changed)**
1. Choose "עם רמז", start. Pass the phone through the four players (tap "הצגה", then "הסתרה והעברה").
2. Normal players see "המילה שלכם" and the word. The imposter sees "אתם המתחזה · הרמז" and the category.
3. Check on **every private screen**: the action button is fully visible above the bottom bar, without scrolling and without the bar covering any of it.

**C. Without a clue**
1. Choose "בלי רמז", start (new game).
2. Imposter's screen: only "אתם המתחזה" and the "נסו לגלות…" sentence, both large, button fully visible, **no scrolling needed**. No word, no category, no "בלי רמז" text.
3. Normal players' screens are unchanged (the word).
4. Finish the passing. In the round screen the first speaker ("התור של") must **not** be the imposter. Repeat with 5–6 new games: the imposter is never first. (They can speak later in the round.)
5. Reveal: shows the imposter and the word only, no "הרמז" line. Result screen: same.
6. "משחק נוסף" with "בלי רמז" still selected behaves the same.

**D. Cut-off checks (the High item)**
1. On the words screen and on the "הצצה למילה שלי" screen during the round, look at the button on your phone: not cut off, with space under it.
2. Long content: use the trip's word list as it comes. If you can, rename a participant to a very long name (then restore it) and confirm the button stays visible. A long word shrinks to fit.
3. Rotate and use a small window if you can: the button may need a small scroll on a very short screen, but it must never be hidden behind the bar.

## 4. Still open from round 2 (unchanged)
- **7** (expenses after the last transfer) is not reproduced; send exact steps and a screenshot if it happens again.
- 26d/26c/stale next-trip card/19/18/7e: fixed in round 2, re-test on the phone as listed in `QA_SUMMARY_FOR_QA_1_3_ROUND2.md`.
- Tests left: 11, 15 (ask for the 1.2 URL), 28 (TIFF), and the manual delete of the failed "https://www.example.com/" document in the old QA trip.

## 5. How to report
Each new item with a severity (High / Medium / Low), the device, the build label (`1.3-7f6baacd`) and a screenshot with the top bar cropped (no names or addresses).
