# 1.5 (trip summary video): QA results, round 2 (for the development agent)

**Date:** 25 December 2026. **Build:** `1.5-093be2e6` on qa.
**Browser result:** finding 1 is fixed. Nothing found in the browser blocks promotion.
**The phone check is still open** and can start on 26 December. 1.5 must not be promoted before it.
QA changed no code.

## Finding 1 (video length): fixed
Calculated with the app's own functions on 56,649 random trips (1 to 24 days, up to 5 Bingo photos a day, any share of challenge videos):
- Longest: 30.2 s for "30 שניות", 60.4 s for "דקה". None more than 0.5 s over.
- Every clip is 2 to 3 s and every photo 1 to 2.5 s.

| Trip | Chosen | Before | Now |
|---|---|---|---|
| 10 days, 4 challenge videos | 30 s | 32.5 s | 30.0 s, 12 shots |
| 14 or 20 days, a video every day | 30 s | 48.5 s | 30.1 s, 8 shots |
| 20 days, a video every day | 60 s | 86 s | 60.0 s, 20 shots |

Built on qa: 30 s with 12 shots and 3 sentences, 30.2 s, in 9 s. 60 s with 24 shots, 4 sentences and Apple Cider, 59.9 s, in 17 s.

## Good to know (not findings)
- With a challenge video every day, the 30 second video has 8 shots, so it shows only 8 days and no Bingo photos. The 60 second one shows all days (20 in the example).
- With very few photos the video is shorter than chosen: 17.5 s with 5 photos.
- Adding a sentence when the limit (3 or 6) is reached replaces one the app chose. The add buttons disappear when all are hand-added.

## Still open, low (not approved for this build)
Findings 2 ("משפט אחר" on an added sentence) and 3 (a removed photo cannot be brought back).

## Not checked
Anything on a phone. A long trip with many challenge videos built live (calculated only). The rest of round 1's list was not repeated: the change touches only length, shot choice and sentence cards.
