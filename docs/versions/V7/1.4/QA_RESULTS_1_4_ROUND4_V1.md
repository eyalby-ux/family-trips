# Release 1.4 — QA round 4: retest of 9, 12 and 13

**From:** QA agent, 22 December 2026, 23:07–23:15. **Build:** `1.4-d4519eca` (code `d4519ec`, qa deploy `6b2ae5a182426a6ff6872ed9`). Production was not changed by QA.
QA changed no code. Browser pane, with a simulated camera and location.

| Item | Result | Evidence |
|---|---|---|
| 9. Second tab | **PASS** | 10 loads of tab B, 2 "no user" moments. Tab A never blank, the text in the open form stayed, and two renames made in tab B reached tab A |
| 12. New trip's games | **PASS** | 3 new trips started right after a save, with the timing that failed in round 3, and one switch right after a save. "לא היום" was still there after a reload in all 4; no sync errors |
| 13. Create screen after a trip switch | **PASS** | The other trip's accepted challenge opens |
| Regression | **PASS** | Retake, Back from the camera then a Bingo photo (Bingo 1 → 2, challenge photo unchanged), accept, photo, "ביצענו!", done after a reload. The home day shows no "יום 1" |
| 14. Switching trips while a challenge is created | **NEW, Low** | See below |
| 15. Sign-out from a second tab (Product Owner, own computer) | **FAIL** | See below |

## 14. A challenge lands in the wrong trip (Low)
**Status:** approved by the Product Owner (22 December): fix it in 1.4 together with finding 15. This replaces the earlier decision to wait.
Development saw this in the code; QA reproduced it once.
**Steps:** tap create in trip A. Within about 3 seconds, before the challenge appears, switch to trip B, which has no challenge today.
**Result:** trip A's challenge appears in trip B and is still there after a reload. Trip B started the next day, so it should have had a home task and got a nearby place instead. Trip A still offers "יוצרים אתגר".
**Limits:** a trip that already has a challenge is not changed: `addOffer()` keeps the existing one (read in the code, not run).
**Cause:** `dcCreate()` adds the answer to the trip that is open when it arrives.
**Suggested fix:** remember the trip id at the start, and ignore the answer if another trip is open. Trip A then gets the same challenge from the server on the next tap.

## 15. Signing out in one tab does not sign out the other (suggested: Medium)
**Status:** approved by the Product Owner (22 December): fix it in 1.4. Deploy to qa only; do not promote.
**Steps (Product Owner):** two signed-in tabs, sign out in the second.
**Result:** the first tab stayed signed in, with the trip on screen, until it was reloaded. After the reload: sign-in screen, no trip visible.
**Expected:** the first tab shows sign-in within a few seconds, without a reload.

**Cause:** `src/main.js` calls `setPersistence(auth, browserLocalPersistence)` on every start. In Firebase Auth 1.13.5 (`PersistenceUserManager`), `setPersistence()` moves the user from IndexedDB to localStorage, but the listener stays on IndexedDB. A sign-out in another tab changes only localStorage, so the first tab is never told and the 3-second check from finding 9 never starts.
**Shown on a local page** with the installed Firebase version, a fake user, simulated server answers and two frames instead of two tabs:

| Start | First frame after sign-out in the second |
|---|---|
| `getAuth()` + `setPersistence(local)`, as in the app | Still signed in after 8 seconds |
| `getAuth()` only | Signed out in 0.1 seconds |

**Suggested fix:** remove both `setPersistence()` calls. `getAuth()` already keeps the user signed in, in IndexedDB. In the local test, a user saved the old way stayed signed in.
**Possibly related:** the short "no user" moments of finding 9 may come from the same move between stores. They did not occur on the local page, so this is not proven. Keep the finding 9 fix.
**Not new in 1.4:** the 1.3 code has the same calls. Not tested on Production.
**Risk:** this changes how every user's sign-in is kept. Retest: an existing user stays signed in after the update, after closing the browser and on an offline start from the home screen; sign-in; sign-out with two tabs; finding 9.

## Still open for 1.4 (at the end of this round)
**Update:** 14 and 15 are fixed and pass on `1.4-6552d8c4`; see `QA_RESULTS_1_4_ROUND5_V1.md`.
- 24 at the real midnight ("QA חצות 22.12").
- Findings 14 and 15: fix and retest. A different account in a second tab was not tested.
- Optional: a mall place in the Google Maps phone app; reaching the real daily limit.

## Test data
New trips: "QA שמירה", "QA שמירה 2", "QA שמירה 3", "QA שמירה 4" and "QA יעד". 1 AI call in this round.
