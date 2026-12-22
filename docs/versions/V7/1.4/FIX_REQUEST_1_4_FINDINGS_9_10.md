# Release 1.4 — fix request for development: findings 9, 10 and 11

**From:** QA agent, 22 December 2026. **Approved by the Product Owner:** fix 9 and 10, and for 11 remove the number from the text.
**Not in scope:** any other change, including the limit itself.
**Work on:** branch `claude/1-4-qa-round1-fixes`. The code on qa is `c80ca54` (`1.4-c80ca54f`); the commits after it are docs only.
**Deadline:** 1.4 must be promoted by 2 January 2027, and QA needs time to retest before that.

The causes below come from reading the code and testing on qa. The suggested fixes are suggestions: choose what fits best, as long as "Done when" holds.

## Finding 9 (Medium): the app goes blank when it is opened in a second tab

**Steps**
1. Open qa in tab A, signed in, with a trip open.
2. Open qa in tab B, or reload it there. Repeat about 5 times; it does not happen every time.
3. Watch tab A without touching it.

**Now:** tab A shows the sign-in screen for about 1 second (2 of 3 loads). It then either comes back, or stays blank with only the account bar. It comes back only when a data update happens to redraw it.
**Expected:** nothing changes in tab A.

**Cause (`src/main.js`)**
1. `onAuthStateChanged` reports "no user" and, about a second later, the same user again. The likely trigger is `setPersistence()` in tab B rewriting the shared sign-in record (not proven).
2. "No user" calls `renderLogin()`, which empties `#app`.
3. The user's return calls `renderApplication()`. It imports `v5-app.js` only when `appLoaded` is false. It is already true, so nothing draws the app again.

**Suggested fix**
- Do not act on "no user" at once when the app is already loaded. Wait briefly, and call `renderLogin()` only if there is still no user. This also protects an open form.
- As a safety net, if the user returns after `#app` was emptied, draw the app again.

**Must not break**
- A real sign-out, also from another tab, still ends on the sign-in screen, with no trip data visible.
- If a **different** account signs in from another tab, tab A must not keep showing the first account's trip. A page reload is fine there.
- The refusal screen for an account that is not invited, and the offline start with a saved trip.

**Done when**
- 10 loads of tab B in a row leave tab A unchanged, including text typed in an open form.
- The "Must not break" cases are checked.
- A test covers "user, no user, same user" with the app loaded, and fails on the old code.

**Note:** `src/main.js` last changed in 1.2, so Production should have the same problem (not tested there).

## Finding 10 (Low to Medium): "איך מגיעים" shows another business when places share a building

**Steps**
1. Accept a challenge at a place in a mall, for example in Dizengoff Center, Tel Aviv.
2. Tap "איך מגיעים" and read the destination name.

**Now:** walking directions open, but Google Maps names something else (3 of 3 places in that mall, on desktop):

| Challenge place | Google Maps shows |
|---|---|
| הסטודיו בסנטר, סטודיו לאומנות של נטע כנפי | ד"ר גב, דיזנגוף 50 |
| Soft cookies דיזינגוף סנטר | ד"ר גב, דיזנגוף 50 |
| Japanese Alliance Church of Tel Aviv | דיזנגוף סנטר/דיזנגוף |

A standalone place shows the right name, on a phone and on desktop. A mall place has not been checked on a phone.
**Expected:** Google Maps shows the place the challenge names.

**Cause:** `directionsUrl()` (`src/daily-challenge.js:172`) sends coordinates in `destination`. Google Maps then uses them and ignores `destination_place_id`.

**Suggested fix:** send the place **name** in `destination`, URL-encoded, and keep `destination_place_id` and `travelmode=walking`. If a saved place has no name or no id, keep the coordinates. QA opened such a link for Soft cookies on desktop and it showed the right place.

**Must not break**
- Challenges already saved: the link is built when the page is shown, so they should get the fix too.
- The kind-of-place link (`maps/search`) stays as it is.

**Done when**
- The link for each of the three places above opens with its own name.
- `tests/release-1-4.mjs:179` is updated. It expects the old link (`destination=32%2C34`), so it will fail after the fix; that is intended.
- Tests cover a Hebrew name with a comma or quotes, and the fallback to coordinates.

## Finding 11 (Low): the text names a daily limit that is not the real one

**Now:** the create screen says "אתגר אחד ביום · משתמש בקריאת AI אחת מתוך 10 היומיות". The limit is a server setting, and on qa it is 50.
**Product Owner decision:** remove the number.
**Suggested text:** "אתגר אחד ביום · משתמש בקריאת AI אחת מתוך המכסה היומית המשותפת". The packing suggestions screen already uses this wording (`src/packing-suggestions-view.js:53`).
**Where:** `src/daily-challenge-view.js`, lines 31 (home and airport days) and 35 (ordinary day). No other place in `src` has the number.
**Do not change:** `FAMILYTRIPS_SMART_IMPORT_DAILY_QUOTA` or the server's limit.

**Done when**
- Neither create screen shows a number of calls, and a test covers both.
- The line still fits at 375 × 667 without pushing the create button off the screen.

## Before handing back to QA
1. Run the full `npm test`, the syntax checks and the build. Read "Building and deploying: two traps" in `IMPLEMENTATION_REPORT_1_4.md` first.
2. Deploy to **qa only**, following the project's usual approval. Check that the three functions answer 401 unsigned. Do not promote.
3. Update the build id in `IMPLEMENTATION_REPORT_1_4.md`, `QA_PHONE_CHECKLIST_1_4.md` and `QA_SUMMARY_FOR_QA_1_4_ROUND2.md`.
4. Tell QA the new build id and anything you solved differently.

**QA will then retest:** 9 with two tabs, sign-out from a second tab, 10 for the three places and a standalone place, 11 on an ordinary day and a home or airport day, and a short regression of the challenge page and Bingo.
