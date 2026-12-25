# 1.4.2 (flight check-in): QA results on Production

**Date:** 25 December 2026. **Build:** `1.4.2-3c600c22`, deploy `6b2e35c1deb0f636c002775c`.
**Result:** pass, in the browser and on the phone (4/4). **QA of 1.4.2 is closed.**
Rollback: 1.4.1, deploy `6b2e2758a36593a1417b474a`.

## Browser (dates simulated)
| Check | Result |
|---|---|
| Page, manifest, main JS and CSS, service worker identical to the tested qa build | Pass |
| The three functions answer 401 unsigned | Pass |
| Still signed in, also after a reload | Pass |
| Button the day before (outbound after a train, return), on the flight day, in the Timeline day view; none two days before | Pass |
| `http://` link refused; a changed link is saved and kept after a reload | Pass |
| Today, Timeline, games and Trip Center open | Pass |

## Phone (Product Owner): 4/4 pass
1. The installed app updated to this build and stayed signed in
2. The check-in link opens, and the app is still on Today afterwards
3. The booking number is copied and pasted
4. The real upcoming trip: countdown, first item and flights are right

## Still open
- Finding 2 (low): no button the day before an overnight return that lands after the trip's end date, when nothing else is next. See round 2.
- Not tested: Smart Import with a real airline confirmation (two made-up ones passed on qa).
