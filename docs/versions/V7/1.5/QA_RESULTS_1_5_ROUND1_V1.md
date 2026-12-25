# 1.5 (trip summary video): QA results, round 1 (for the development agent)

**Date:** 25 December 2026. **Build:** `1.5-76714d32` on qa. **Production deadline:** 4 January 2027.
**Browser result:** one finding to fix before promotion, two low ones. Everything else tested passes.
**Nothing has been checked on a phone yet.** That is the main remaining risk for this release.
QA changed no code. Fixes need the Product Owner's approval.

## Must fix before promotion
### 1. The video can be much longer than the chosen length (medium)
Every challenge video always takes 3 seconds and a photo never gets less than 1 second, so with many challenge videos the total passes the chosen length. Calculated with the app's own `selectShots()`, `pickSentences()` and `storyboard()`, one challenge a day:

| Trip | Chosen | Video length |
|---|---|---|
| 10 days, 4 challenge videos | 30 s | 32.5 s |
| 10 days, 10 challenge videos | 30 s | 44.5 s |
| 14 or 20 days, a video every day | 30 s | 48.5 s |
| 20 days, a video every day | 60 s | 86 s |

**Expected:** 30 or 60 seconds, as chosen (scope, "אורך").
**Suggestion:** fit the clips to the time that is left. The scope allows 2 to 4 seconds a clip; 2 seconds alone is not enough for the longest cases, so also limit how many shots go in.
Not reproduced in a built video: the QA trip has only two challenge videos (it came out at 30.1 s).

## Low
### 2. "משפט אחר" on an added sentence changes a different one
Add a sentence marked "יש כאן שם", then tap "משפט אחר" on it: the other card of that day changes, not this one. Suggestion: no "משפט אחר" on added sentences.
### 3. A removed photo or sentence cannot be brought back
After "להוציא", going "חזרה" and opening the preview again does not restore it. With everything removed, the preview is empty with no explanation. Closing the screen and starting again does restore it.

## Passed (desktop browser, 390 px, clock moved to 26 December)
| Check | Result |
|---|---|
| No card before the trip ends, or on an ended trip without game photos | Pass |
| Video code fetched only on the tap | Pass |
| 30 s: 12 shots chosen, every one of the 10 days; built with 11 after removing one, plus 2 sentence cards: 30.1 s, 1080x1920, H.264 + AAC, 15.3 MB, built in 9 s | Pass |
| 60 s with Apple Cider Juiced: 23 shots (24 less the removed one), 60.1 s, 39.6 MB, built in 17 s; music throughout, fades at the end | Pass |
| Opening, captions, sentence card and end card: Hebrew right to left, inside the frame, no author | Pass |
| No location or other metadata box in the file | Pass |
| Choosing the opening picture, removing a shot, swapping and adding a sentence | Pass |
| Sentences with a participant's name are not chosen by themselves; names appear only with "להציג שמות" | Pass |
| Cancel and build again; Back and ✕ return to Today | Pass |
| Screen lock during a build stops it and says so (simulated) | Pass |
| Unreadable challenge video: still picture, or left out and marked (simulated) | Pass |
| Offline note (simulated); children notice once before the first share; right file handed to sharing (simulated) | Pass |
| 1.4.1 and 1.4.2 on this build: countdown, packing, check-in the day before and on the day | Pass |

## Not checked
- Phones: build time, memory, sharing, Instagram, saving to the gallery, how the music sounds.
- A real iPhone video, a real 60 second challenge video, real offline use, the mobile-data warning, the reload message, the MediaRecorder fallback.

## Test data
"QA סרטון סיכום" was only viewed; it counts as ended from 26 December.
