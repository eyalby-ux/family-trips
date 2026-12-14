# 0.9.8 המתחזה — summary for the planning assistant

**Status:** built, tested, deployed to **qa only** as `0.9.8-4d8efe13`. **Pushed** (`origin/version/V7` at `4d8efe1`, on the PO's "apply all and push it"). Not promoted to Production. Waiting for QA.

**Commits:** `1021987` docs · `f68b361` the game · `a80c828` polish from the live check · `120ce86` docs · `2b88ce3` minimal word round · `4d8efe1` shorter round card (fits 375×667).

**Changed after the PO's design request:** the word round shows only the lap, the current player and the next player (no order list, no instructions). The order rule moved to "איך משחקים" on the game page, with the PO's sentence verbatim. Verified live at 375×667: no scroll.

**Built as the kickoff says:** new built-in game "המתחזה", players chosen on the shared screen (min 3), laps 1–10 / "בלי הגבלה" (default 3, remembered), one imposter at random (not twice in a row when avoidable), speaking order drawn by the app (imposter can be first, same order every lap), straight to the reveal after the last lap or earlier by choice, "הצצה למילה שלי", no vote and no score, both results with the shared celebration, "משחק נוסף". The word screen and the imposter's hint screen are produced by **one template** — a test compares their markup and the CSS has nothing that tells them apart; verified live on five private screens (one structure). The list of word-and-hint pairs is only ever shown as "N מתוך M נשארו". One new server kind spends **one** of the shared 10 daily calls. A used-up list shows frame 9; the game works offline from the saved list.

**Numbers:** list asked ~20, kept ≤24 (min 8); recent words remembered 120; word ≤30 chars/4 parts, hint ≤30 chars/3 parts. Real model, QA Test Trip: first list 20 pairs, rebuild 19 pairs with none of the earlier words.

**Your attention, PO:**
1. I wrote a few strings the kickoff did not give (the two sentences under the private screens, the peek picker, "זו המילה האחרונה…", the confirm texts). All are listed in the implementation report.
2. The pass screen shows names as chips instead of the mockup's column (5 players pushed the button off the screen).
3. The hidden list is hidden in the UI only; it is plain data in the trip's database.
4. Frame 9 appears when the family presses "משחק חדש" on a used-up list, not right after the last game.
5. Minimal round: "ואחר כך:" is used instead of the mock-up's "אחריו" (names carry no gender); with "בלי הגבלה" the page sentence about the last word does not strictly apply; during play the speaking order is no longer visible, only the next name.

**For QA:** ≥3 players on one phone, a trip with hotels/activities, a device that can go offline, a second device/Editor for resume; each list build costs one of the day's 10 smart actions. Brief: `QA_BRIEF_0_9_8.md`. Full detail: `IMPLEMENTATION_REPORT_0_9_8.md`.
