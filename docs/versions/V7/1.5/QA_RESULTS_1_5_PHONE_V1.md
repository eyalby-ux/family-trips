# 1.5 (trip summary video): QA phone check (for the development agent)

**Date:** 26 December 2026. **Build:** `1.5-093be2e6` on qa. **Trip:** "QA סרטון סיכום".
**Result:** Android passed all six steps, as reported by the Product Owner. **The iPhone was not tested.**
No new findings. QA changed no code. Only the Product Owner promotes.

| # | Step | Android | iPhone |
|---|---|---|---|
| 1 | Version after closing and reopening | Pass | Not tested |
| 2 | 30 second video with Apple Cider: Hebrew readable, music heard | Pass | Not tested |
| 3 | "דקה" with Apple Cider Juiced: no crash or reload | Pass | Not tested |
| 4 | Saved to the gallery; shared to WhatsApp; children's photos note before the first share | Pass | Not tested |
| 5 | "ביטול" and screen lock during a build; a new build works | Pass | Not tested |
| 6 | Airplane mode: clear message, no crash | Pass | Not tested |
| 7 | A video filmed on an iPhone, used in a build | Not tested | Not tested |

Build times were not reported.

## Not covered
- Anything on an iPhone: building, memory, saving, sharing, music.
- A real iPhone clip (HEVC/MOV), on either phone. The test trip has computer-made videos only.
- A real 60 second challenge video, and sharing to Instagram.
- From `QA_PHONE_CHECKLIST_1_5.md`, these were not separate steps in this check: 3, 5, 6, 7, 8 and 14. Part of them was checked in the browser (rounds 1 and 2).

## Still open, low (not approved for this build)
Findings 2 and 3 from round 1.
