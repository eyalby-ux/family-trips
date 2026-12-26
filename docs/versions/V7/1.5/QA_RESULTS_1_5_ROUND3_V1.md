# 1.5 (trip summary video): QA results, round 3 (for the development agent)

**Date:** 26 December 2026. **Build:** `1.5-49c48a70` on qa (commit `49c48a7`).
**Browser result:** finding 5 is fixed. No new findings, nothing blocks promotion.
**Still open:** a short phone check of this build. Do not promote before it and the Product Owner's approval.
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

## Phone check still to do (one phone, about 2 minutes)
Version, position of the box, the message with names on, no message and no names with it off, one build.

## Still open, low (not approved for this build)
Findings 2, 3 and 4.
