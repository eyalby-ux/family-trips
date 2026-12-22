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

## 14. A challenge lands in the wrong trip (Low)
**Decision (Product Owner, 22 December):** not fixed in 1.4; fix it after 1.4.
Development saw this in the code; QA reproduced it once.
**Steps:** tap create in trip A. Within about 3 seconds, before the challenge appears, switch to trip B, which has no challenge today.
**Result:** trip A's challenge appears in trip B and is still there after a reload. Trip B started the next day, so it should have had a home task and got a nearby place instead. Trip A still offers "יוצרים אתגר".
**Limits:** a trip that already has a challenge is not changed: `addOffer()` keeps the existing one (read in the code, not run).
**Cause:** `dcCreate()` adds the answer to the trip that is open when it arrives.
**Suggested fix:** remember the trip id at the start, and ignore the answer if another trip is open. Trip A then gets the same challenge from the server on the next tap.

## Still open for 1.4
- 24 at the real midnight ("QA חצות 22.12").
- Sign-out from a second tab: Product Owner. QA does not sign the owner out.
- Optional: a mall place in the Google Maps phone app; reaching the real daily limit.

## Test data
New trips: "QA שמירה", "QA שמירה 2", "QA שמירה 3", "QA שמירה 4" and "QA יעד". 1 AI call in this round.
