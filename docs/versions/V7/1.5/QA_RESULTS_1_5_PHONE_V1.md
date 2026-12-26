# 1.5 (trip summary video): QA phone check (for the development agent)

**Date:** 26 December 2026. **Build:** `1.5-093be2e6` on qa. **Trip:** "QA סרטון סיכום".
**Result:** passed on Android and on iPhone. No must-fix finding. Two new low findings (4 and 5).
QA changed no code. Only the Product Owner promotes.

| Step | Android | iPhone |
|---|---|---|
| Version after closing and reopening | Pass | Pass |
| 30 second video | Pass, with music | Pass, without music (video file checked) |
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

A third video, 30 seconds without music, was built on the iPhone: 30.2 s, all 10 days, 1 sentence card, no names.

## Finding 5, low: names can be turned on without noticing (not approved for this build)
The first iPhone video shows a participant's name in the Bingo captions, and the app chose a sentence with a name by itself, so "להציג שמות" was on. The Product Owner does not remember whether they ticked it.
- With the box left empty, the second iPhone video has no names.
- On qa at 390 px in the browser, no other option ticked the box. In the code only the box sets it, and it is off each time the screen opens.
- Most likely a tap on the box, by mistake or on purpose. Not proven.

The row is full width, 8 px under the music choices and 10 px above the main button, and nothing later says that names are on. Suggestion: move it away from both, and show "שמות מוצגים בסרטון" in the preview when it is on.

## Finding 4, low, cosmetic (not approved for this build)
When a title with "TLV → BKK" wraps after the arrow, the first line ends with an arrow pointing back at TLV, and BKK is alone on the second line. Seen on day 1 on both phones, in the day title and the caption. On one line it is correct.

## Not covered
- A real iPhone clip (HEVC/MOV) and a real 60 second challenge video. The test trip has computer-made videos only.
- Sharing to Instagram.
- From `QA_PHONE_CHECKLIST_1_5.md`, these were not separate steps in this check: 3, 5, 6, 7, 8 and 14. Part of them was checked in the browser (rounds 1 and 2).

## Still open, low (not approved for this build)
Findings 2 and 3 from round 1, and findings 4 and 5.
