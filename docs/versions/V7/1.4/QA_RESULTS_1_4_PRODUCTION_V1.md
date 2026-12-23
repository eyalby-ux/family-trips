# 1.4 on Production: QA results

**Date:** 23 December 2026
**Address:** `https://familytripz.netlify.app`
**Build:** `1.4-6552d8c4` (the build QA passed on qa)
**Result:** pass. No new findings. QA for 1.4 is closed.

## Checks in the desktop browser (QA agent)
| Check | Result |
|---|---|
| Five served files compared with qa (page, script, style, manifest, service worker) | Identical |
| Three server functions, signed out | 401 |
| Google sign-in; still signed in after a reload | Pass |
| Trip list loads | Pass |
| New daily challenge created (AI and Google Maps place check, status 200) | Pass |
| Accepted challenge still there after a reload, and shown on Today | Pass |
| Directions link has the place name and its Google Maps ID (link not opened) | Pass |
| Challenge history shows the earlier challenge and its photo | Pass |
| New task still there after a reload | Pass |
| Timeline, trip center, games list, add form, settings, About | Open normally |

The location was simulated. This browser cannot run the service worker, so offline use was checked on the phone only.

## Checks on the phone (Product Owner)
| Step | Result |
|---|---|
| 1. Close the app and open it from the home screen | Pass |
| 2. About shows `1.4-6552d8c4` | Pass |
| 3. The Thailand trip looks right | Pass |
| 4. Airplane mode, close and reopen: the trip opens | Pass |

## Not tested on Production
- Smart import from a document or link.
- Taking a new challenge photo or video.
- Trip sharing.
- Still optional from qa: a mall place in the Google Maps phone app, the real daily AI limit, a different account in a second tab.

## Test data
All 18 QA trips were permanently deleted on 23 December, with the Product Owner's approval. qa and Production use the same data, so they are gone from both. The next QA round must create new trips.

## Before the Thailand trip
Each family phone should open the app once online and show `1.4-6552d8c4` in About. Only the Product Owner's phone is confirmed.
