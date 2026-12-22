# Release 1.4 — QA round 3: retest of findings 9, 10 and 11

**From:** QA agent, 22 December 2026. **Build:** `1.4-33dc8061` (code `33dc806`, qa deploy `6b2ae28b4689b613459f0d5e`). **Production:** `1.3-0ffbe942`.
QA changed no code. **Approved by the Product Owner (22 December): fix the rest of 9, plus 12 and 13. Deploy to qa only; do not promote.** Tested in the browser pane, with a simulated camera.

| Finding | Result |
|---|---|
| 9. Blank app with a second tab | **PARTLY FIXED.** The screen stays, but form text is lost and live updates stop |
| 10. Maps destination name | **PASS** |
| 11. Daily limit text | **PASS** |
| Regression: challenge page, camera, Bingo | **PASS** |
| 12. A new trip's games are not saved | **NEW**, Medium |
| 13. The create screen covers another trip's challenge | **NEW**, Low |

The first deploy of this build (`6b2ae13f75500020ab389805`) did not start: it was built without `.env.local`. File comparison, 401 checks and `npm test` do not catch this. After each deploy, check that the bundle contains the Firebase project id and open the page once.

## 9. Still open: lost form text and no live updates (suggested: Medium)
**What passed:** 14 loads of tab B gave 4 short "no user" moments of 0.8 seconds. Tab A never went blank and never showed sign-in.

**What fails**
1. **Form text is erased.** Text typed in tab A's open "הוספה" form was gone after the first 10 loads. Control: 25 seconds without tab B, the text stayed.
2. **Tab A stops receiving updates, with no lasting sign of it.** After a "no user" moment, the trip was renamed in tab B. Tab A still showed the old name 6 seconds later. Control: after reloading tab A, the next rename arrived without a reload.

**Cause:** during the "no user" moment Firestore ends every listener of the trip with `permission-denied` (console: 13 × "Trip subscription failed"). `openTrip()`'s error handler in `src/v5-app.js` calls `render()`, which redraws the open form. Nothing subscribes again when the user returns. In a later "no user" moment the form stayed, which fits: the listeners were already dead.

**Suggested fix:** when the same user returns, subscribe to the open trip again. Do not redraw an open form because of a listener error.
**Done when:** 10 loads of tab B with at least one "no user" moment leave the form text in place, and a change made in tab B afterwards appears in tab A.

## 12. New: a new trip's games are not saved to the cloud (suggested: Medium)
**Steps**
1. In trip A, save something (Settings, trip details, save).
2. Start a new trip before that save has finished. The test clicked within a fraction of a second; a slow connection should make the window longer (not measured).
3. Name the new trip and save. On Today tap "לא היום".
4. Reload.

**Result:** the choice is gone, and "יוצרים אתגר" is back. Console: "Firestore sync failed … No document to update: …/games/game-imposter". On another new trip an accepted challenge with its photo was lost the same way. The screen looks normal until the reload; the console shows each failed save.
**Expected:** everything done in a new trip is saved.

**Cause, from the code:** `save()` sets `lastSyncedSnapshot=committedSnapshot` when a write finishes, even if another trip is open by then. The new trip is then compared with the old trip. The built-in games have the same ids in every trip, so they look already saved and are never created. Later changes try to update records that do not exist, and the whole batch fails.
**Suggested fix:** update `lastSyncedSnapshot` only if the finished save belongs to the trip that is open now.
**Also check:** switching between trips right after a save.
**Not new in 1.4:** this saving code did not change since 1.3, so Production should have it too (not tested there). Trips that already have their game records are not affected by these steps.

## 13. New: the create screen covers another trip's challenge (suggested: Low)
**Steps:** open "ליד איפה לחפש?" in trip A and leave it without the back arrow. Switch to trip B, which has an accepted challenge. On Today tap "לאתגר".
**Result:** the create screen appears instead of the challenge. The back arrow then shows the challenge.
**Cause:** `dcUi.step` stays `'where'` when the trip changes.
**Suggested fix:** reset `dcUi` when a trip is opened or started.

## 10 and 11: what was checked
- **10:** from the app's own button, with challenges saved before the fix. A mall place (הסטודיו בסנטר) and a standalone place both open under their own names, walking. The kind-of-place link is unchanged. Development reported the other two mall places as correct; QA did not repeat them.
- **11:** ordinary day and home day show "אתגר אחד ביום · משתמש בקריאת AI אחת מתוך המכסה היומית המשותפת". At 375 × 667 the home day's create button is on screen. On an ordinary day it needs scrolling; the changed line is below the button, so it does not move it.

## Regression
Photo, "ביצענו!" enabled, Back from the camera, then a Bingo photo: Bingo cell found, challenge photo unchanged, both still there after a reload. 9 games listed, האתגר היומי first.

## Correction to round 2
On "QA מכסה" the saves were failing because of finding 12. Its results for 25 and for the worst case of finding 7 were seen on screen only. The finding 7 case was repeated here on "QA סוג מקום" with saved data and passed. For 25, the three challenges came from the server and differed, but the app's own history was not saved.

## Not tested
- Sign-out from a second tab, and a different account in a second tab. QA does not sign the owner out.
- 24 at the real midnight.
- A place in a mall in the Google Maps phone app.
