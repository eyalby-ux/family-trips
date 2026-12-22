# Release 1.4 — QA round 5: retest of 14 and 15

**From:** QA agent, 22 December 2026. **Build:** `1.4-6552d8c4` (commits `c837984` for 14 and `6552d8c` for 15, qa deploy `6b2aead16b3705745aa902cd`). Production was not changed by QA.
QA changed no code. Browser pane, with a simulated camera and location.

| Item | Result | Evidence |
|---|---|---|
| 14. Switching trips while a challenge is created | **PASS** | The first trip's answer was held back 9 seconds. Meanwhile the second trip made its own challenge. The late answer changed nothing there. Tapping create again in the first trip gave its challenge. All correct after a reload |
| 15. Sign-out from a second tab | **PASS** | Product Owner, own computer and phone: all four steps below passed. Checked by QA: still signed in after the update, and the sign-in is now kept only in IndexedDB, the store Firebase listens to |
| 9. Second tab | **PASS** | 10 loads of tab B, no "no user" moment at all (2 in round 4). Form text stayed; two renames made in tab B reached tab A |
| 12. New trip's games | **PASS** | 3 new trips started right after a save. No sync errors; the choice in "QA שמירה 5" was still there after a reload |
| 13. Create screen after a trip switch | **PASS** | The other trip's challenge opens |
| Regression | **PASS** | Retake, Back from the camera then a Bingo photo (2 → 3, challenge photo unchanged), accept, photo, "ביצענו!" on a home day, done after a reload |

## Product Owner's test for 15: all four steps PASS (22 December)
1. Open qa in the normal browser and reload. Still signed in; אודות shows `1.4-6552d8c4`.
2. Open a second tab, sign out there. The first tab shows sign-in within about 5 seconds, without a reload.
3. Sign in, close the whole browser, reopen it. Still signed in.
4. Phone, installed qa app: open it with internet, close it, turn on airplane mode, open it. The trip appears.

## Known limit
From development's code reading, not tested: a tab that was started offline does not notice a sign-out in another tab until it is reloaded.

## Still open for 1.4
- 24 at the real midnight ("QA חצות 22.12", "QA סוג מקום").
- Optional: a mall place in the Google Maps phone app; reaching the real daily limit; a different account in a second tab.

## Test data
New trips: "QA שמירה 5", "QA שמירה 6", "QA יעד 2". 3 create requests, up to 3 AI calls.
