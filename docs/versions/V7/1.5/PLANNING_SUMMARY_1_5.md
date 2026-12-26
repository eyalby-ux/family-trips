# For the planning assistant (2026-12-26)

Replaces the 24 December summary.

## Where things stand
- **Production:** `1.5-49c48a70` (deploy `6b2f695b3e4e7648c7059b56`), approved by the Product Owner on 26 December, ahead of the 4 January gate. The trip (7–26 January) runs on 1.5.
- **qa:** the same build.
- **Rollback:** 1.4.2, deploy `6b2e35c1deb0f636c002775c`. No data, rules or function changes to undo.
- **QA's Production check:** passed in the browser. The phone check is still open; it also covers whether phones stayed signed in (QA's test browser lost its Production sign-in once, cause unknown).
- `version/V7` on GitHub holds the code, the promotion record and QA's results.

## Since 1.4.1
- **1.4.2, flight check-in:** in Production on 25 December, QA closed.
- **1.5, trip summary video:** 30 or 60 second video from Bingo and Daily Challenge photos and videos, with the family's sentences and optional music. The app chooses, the family can change.

## Changed from the 1.5 scope
- A video is kept to its length. On long trips some days are left out, so "at least one shot per day" does not hold there.
- Sentence cards are limited to 3 (30 s) or 6 (60 s), at most one per day unless added by hand.
- "להציג שמות" moved to "מה נכנס" after it was ticked by mistake in the phone test; the preview now says when names are on. It is off every time the screen opens.

## Known gaps in testing
- A video filmed on an iPhone was never used in a build.
- The names line in the preview was seen in the browser only.
- The final build was not run on Android (the previous one passed on Android and iPhone).

## Open, low, for a later version
| Version | Finding |
|---|---|
| 1.4.2 #2 | An overnight return landing after the trip ends gets no day-before check-in button when nothing else is next |
| 1.5 #2 | "משפט אחר" on a sentence added by hand changes a different card |
| 1.5 #3 | A removed photo or sentence cannot be restored |
| 1.5 #4 | "TLV → BKK" wrapping after the arrow leaves it pointing at TLV |

## Before the trip
1. Each family member closes and reopens the app once online, to pick up 1.5.
2. iPhones: camera format "Most Compatible".
3. Make one video that includes a clip filmed on an iPhone.

## To decide
- **Freeze until after the trip?** Developer's recommendation: yes, fix only what blocks use.
- **QA trips:** "QA סרטון סיכום" and "QA 1.4.2 טלפון" are still in the shared database (qa and Production use the same one). Delete them before the trip, or keep them.
