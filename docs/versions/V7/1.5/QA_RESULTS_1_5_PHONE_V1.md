# 1.5 (trip summary video): QA phone check (for the development agent)

**Date:** 26 December 2026. **Build:** `1.5-093be2e6` on qa. **Trip:** "QA סרטון סיכום".
**Result:** passed on Android and on iPhone. No must-fix finding. One new low finding (4).
QA changed no code. Only the Product Owner promotes.

| Step | Android | iPhone |
|---|---|---|
| Version after closing and reopening | Pass | Pass |
| 30 second video with music | Pass | Not reported |
| "דקה" video with music: no crash or reload | Pass | Pass (video file checked) |
| "שמירה בטלפון": in the gallery, and it plays | Pass | Pass |
| Share to WhatsApp | Pass | Pass (video file received) |
| Children's photos note before the first share | Pass | Not reported |
| Screen lock during a build; a new build works | Pass | Pass |
| "ביטול" during a build | Pass | Not reported |
| Airplane mode: clear message, no crash | Pass | Pass |
| A video filmed on an iPhone, used in a build | Not tested | Not tested |

Steps are as reported by the Product Owner, except where the file was checked. Build times were not reported.

## The two "דקה" videos, checked by QA after WhatsApp
| | Android | iPhone |
|---|---|---|
| Length | 59.8 s | 60.0 s |
| Music | To the end, with a fade out | Same |
| Days | All 10, in order | Same |
| Sentence cards | 3 | 2 |
| Black or frozen parts, location in the file | None | None |

Hebrew, English, Thai and Japanese text is readable and inside the frame in both. WhatsApp reduced both files, so this is not a check of the original 1080x1920 file.

The iPhone video shows the participant's name in the Bingo captions; the Android one does not. In the code, names are off each time the screen opens and only ticking "להציג שמות" turns them on. The Product Owner was asked whether it was ticked and has not said yet.

## Finding 4, low, cosmetic (not approved for this build)
When a title with "TLV → BKK" wraps after the arrow, the first line ends with an arrow pointing back at TLV, and BKK is alone on the second line. Seen on day 1 on both phones, in the day title and the caption. On one line it is correct.

## Not covered
- A real iPhone clip (HEVC/MOV) and a real 60 second challenge video. The test trip has computer-made videos only.
- Sharing to Instagram.
- From `QA_PHONE_CHECKLIST_1_5.md`, these were not separate steps in this check: 3, 5, 6, 7, 8 and 14. Part of them was checked in the browser (rounds 1 and 2).

## Still open, low (not approved for this build)
Findings 2 and 3 from round 1, and finding 4.
