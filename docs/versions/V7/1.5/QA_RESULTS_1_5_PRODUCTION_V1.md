# 1.5 (trip summary video): QA results on Production

**Date:** 26 December 2026. **Build:** `1.5-49c48a70`, deploy `6b2f695b3e4e7648c7059b56`.
**Result:** pass, in the browser and on the phone (4/4). **QA of 1.5 is closed.**
Rollback: 1.4.2, deploy `6b2e35c1deb0f636c002775c`.

## Browser, on "QA סרטון סיכום" (dates simulated for the last three rows)
| Check | Result |
|---|---|
| Page, manifest, service worker, main JS and CSS, the video screen and both songs identical to qa | Pass |
| The three functions answer 401 unsigned | Pass |
| Signed in, also after a reload (see the note) | Pass |
| Names: off on open, message and names in the preview when on, off again after ✕ | Pass |
| 30 s video with Apple Cider: 30.2 s, 1080x1920, 17 MB, 12 s to build, sound in the file | Pass |
| Countdown and packing list before the trip; no video card before the trip ends | Pass |
| Check-in button the day before and on the flight day; none two days before or the day after | Pass |
| Today, Timeline, games and Trip Center open | Pass |

For the check-in row a link was added to the QA flight and removed again afterwards.

## Note: the test browser was signed out of Production
At the first check after the promotion the saved Production sign-in was gone from the test browser, after a request that got a 400. qa was still signed in. 1.5 changed no sign-in code since 1.4.2. The cause is not known. After signing in again it held through reloads. The phones stayed signed in (phone check, step 1).

## Phone (Product Owner, asked for on iPhone and Android): 4/4 pass
1. Still signed in after closing and reopening, and the version is this build
2. A 30 s video with music and names off plays with sound and shows no name
3. The video is saved to the gallery and plays there
4. The real upcoming trip: countdown and first item are right, and there is no video card

## Known gaps
A video filmed on an iPhone was never used in a build. Findings 2, 3 and 4 are open, low.
