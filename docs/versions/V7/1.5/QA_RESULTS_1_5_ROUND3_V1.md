# 1.5 (trip summary video): QA results, round 3 (for the development agent)

**Date:** 26 December 2026. **Build:** `1.5-49c48a70` on qa (commit `49c48a7`).
**Browser result:** finding 5 is fixed. No new findings, nothing blocks promotion.
**iPhone result:** passed, with one item not confirmed on a phone (below). QA on qa is complete.
Promotion still needs the Product Owner's direct approval.
QA changed no code.

## Checked at 390x844 on "QA סרטון סיכום"
| Check | Result |
|---|---|
| "להציג שמות" sits under "מה נכנס", away from the music and the main button | Pass |
| Off when the screen opens; no length, music, games or sentences choice ticks it | Pass |
| Names off: no message in the preview, no name in any caption, named sentences only offered | Pass |
| Names on: the preview starts with "שמות מוצגים בסרטון", Bingo captions end with the name | Pass |
| Names on, then ✕ and open again: off, no message, no names in 24 captions | Pass |
| Built with names on, 30 s: 30.0 s, 1080x1920, 15.3 MB, 10 s to build, name in the frame | Pass |
| Built with names off, "דקה" with Apple Cider: 59.7 s, 1080x1920, 40.8 MB, 18 s to build, no name in the frame looked at | Pass |

The code change is limited to `src/summary-video-screen.js` and one test, so earlier checks were not repeated.

## iPhone check of this build, 26 December
| Check | Result |
|---|---|
| New version, position of "להציג שמות" | Pass, reported by the Product Owner |
| 30 s video without music, file checked by QA: 30.2 s, all 10 days, no names, no black or frozen parts | Pass |
| The preview message with names on, and the box empty after opening again | Not confirmed on a phone; passed in the browser |

This build was not checked on Android. The full phone check on both phones was on `1.5-093be2e6` (`QA_RESULTS_1_5_PHONE_V1.md`).
Known gap: a video filmed on an iPhone was never used in a build.

## Still open, low (not approved for this build)
Findings 2, 3 and 4.
