# QA results — Release 1.4 (האתגר היומי), round 2 (browser pane)

**Current qa build: `1.4-c80ca54f`** (deploy `6b2ad8d19db1c54d7dfcaa20`). Most results below are from `1.4-ea49ac7c` (22 Dec 2026, 20:30–20:50); findings 6, 7 and 8 were fixed after that, and item 31 ran on `1.4-acc2ab91`. Production: `1.3-0ffbe942`.
**Device:** desktop app browser pane at 390 × 844 and 375 × 667. Not a phone. Location is **refused** for the site in this pane. Photos are a generated image sent through the file input, not the camera.
**Location counter:** the browser's location functions were wrapped to count calls. The counter was proven on item 7, where it read 1.

## Round 1 findings

| # | Finding | Round 2 result |
|---|---|---|
| 1 (High) | Home and airport tasks ask for location | **Fixed in the browser.** Home and last-flight day: created on the first try, 0 location calls. First-flight day: create not run live by this session. Confirm all on a phone |
| 2 (Medium) | Pages do not fit the screen | **Fixed** for the tasks seen (152–175 characters). See "Fit" |
| 3 (Docs) | Two home-day rules | **Fixed.** One rule in the docs; the home card shows on 22 Dec for a trip starting 23 Dec |
| 4 (Low) | Message points to a disabled option | **Fixed**, both cases |
| 5 (Low) | Done line on the home day | **As decided** |

## Results by checklist number

| # | Result | Note |
|---|---|---|
| 5 | PASS | No plan item: plan option disabled, "לידנו עכשיו" on |
| 7 | PASS | With a plan place: "…אפשר לחפש לפי התכנית של היום." Without: "…אפשר לאפשר מיקום בהגדרות הטלפון ולנסות שוב." Nothing created. Choosing "לידנו עכשיו" does not ask; only the create button does |
| 9 | PASS | Taste challenge: "Soft cookies דיזינגוף סנטר", 2 m, Google-checked, "מבוגר מאשר את האוכל לפני שטועמים" shown |
| 10 | PARTIAL | "איך מגיעים" links to walking directions with a place id. Link not opened; real location needs a phone |
| 12 | PASS | "לא היום" on the **offer** (not reached in round 1): confirm text, then "אין אתגר היום", no create button, still so after a reload |
| 13 | PASS | "ביצענו!" disabled until a photo is added |
| 14 | PARTIAL | Small preview, tap opens full screen, close returns to the page. Real camera, flip and retake: phone |
| 19 | PASS | Home day: "אתגר אחד בוצע". Trip day 3: "אתגר אחד בוצע מתוך 3 ימים" |
| 21 | PARTIAL | List correct except the day label, see finding 6 |
| 27 | PASS (browser) | First try, 4.5 s, 0 location calls, no place, no map button |
| 28 | PARTIAL | Existing challenge from earlier today shows "שדה התעופה · TLV", terminal task, no map button. Create not run live by this session |
| 29 | PASS (browser) | Card frame "המשימה האחרונה…", BKK; first try, 4.9 s, 0 location calls |
| 30 | PARTIAL | 3 create requests for 3 challenges, none for "לא היום". Quota records not read |
| 31 | PASS (browser) | On `1.4-acc2ab91`: all 9 games open with no errors. Bingo: photo saved, cell found, full-screen view with replace and erase, file-picker fallback when the camera is blocked. ניחוש הרגעים starts. Games that need an AI call were opened, not built. Real camera and flip: phone. See finding 7 |

### Fit (safety line and buttons visible in every case)

| Page | 390 × 844 | 375 × 667 |
|---|---|---|
| Home: offer | fits | not measured |
| Home: challenge page with a photo | fits | fits |
| Ordinary: offer | fits | fits |
| Ordinary: challenge page, no photo | fits | scrolls 6 px; everything readable |
| Ordinary: challenge page with a photo | fits | not measured |
| First flight day: challenge page | fits | fits |
| Last flight day: challenge page | fits | fits |
| Last flight day: offer | fits | not measured |

## New findings

6. **The home day is listed as "יום 1" (suggested: Low).** In "האתגרים שביצענו", a challenge done on 22 Dec for a trip that starts on 23 Dec reads "יום 1 · יום שלישי, 22 בדצמבר". A challenge on the real first day will also read "יום 1".
   Cause: `dayNumber()` in `src/daily-challenge.js:134` never returns less than 1, and `dayLabel()` in `src/daily-challenge-view.js:7` always prints it. The first-flight day has the same problem when the flight is before the trip start.
   Expected: no day number before the trip starts.
   **Fixed and on qa:** commit `acc2ab9`, build `1.4-acc2ab91`, deploy `6b2ad38c50aee7a5c941a9a6` (22 Dec). The home day now shows only "יום שלישי, 22 בדצמבר". New test in `tests/release-1-4.mjs`; all 73 test files pass.

7. **A Bingo photo is lost after leaving the challenge camera with Back (suggested: Medium).** Build `1.4-acc2ab91`, browser with a fake camera stream; confirm on a phone.
   Steps: open an accepted challenge, tap "צילום תמונה", leave the camera with the phone's Back gesture (not "ביטול"), open Bingo, tap a cell and take a photo.
   Result: the photo is not saved, the cell stays unfound and there is no message (2/16 stayed 2/16). The next photo is saved (3/16). Control without the Back step: saved.
   Cause: `cameraSink` in `src/v5-app.js` stays `'daily'` when the camera is closed by Back (`popstate`); only "ביטול" and a stored challenge photo reset it. `startBingoCapture()` never sets it.
   Worse case, **from reading the code, not reproduced:** if the same trip has an accepted challenge today, the Bingo photo is attached to the challenge and replaces its photo or video.
   **Fixed and on qa:** commit `f0456cc`, build `1.4-f0456ccc`, deploy `6b2ad6bc62eaab3e57153dd2` (22 Dec). `startBingoCapture()` now resets `cameraSink`, which also covers the worse case and a cancelled file picker. New test; all 73 test files pass. Same steps repeated on qa with the fake camera: the photo is saved (3/16 to 4/16). The worse case is covered by the code change but not run live. Confirm both on a phone.
8. **Today can suggest the Daily Challenge twice (suggested: Low).** On a new trip with nothing planned today, "הצעת משחק ליום פנוי" suggests "האתגר היומי" right above the challenge's own card (seen on "QA טלפון ב בית 22.12").
   **Fixed and on qa** (owner decision, 22 Dec): commit `c80ca54`, build `1.4-c80ca54f`. The suggestion skips the Daily Challenge, also when it is a favourite; it stays the first tile in the games list. New test; the 1.3 test that locks Today to 1.2 lists this as an approved change.

**Question for the owner (not a bug):** an ordinary challenge created at 20:44 tells the family to go "באור יום" and "בשעות היום", and there is no second challenge that day. Is that acceptable in the evening?
**Decided (22 Dec): no daylight condition at all.** Removed from the AI prompt, the safety line ("עם מבוגר, ובלי להתרחק מהקבוצה.") and the note on "ליד איפה?"; the prompt now also tells the AI not to mention the time of day. Commit `ed6f80c`, on qa in `1.4-c80ca54f`. A challenge created after this change has not been read yet. Challenges created before the change keep their saved text.

## Second session (22 December, from 22:15, build `1.4-c80ca54f`)

Browser pane at 390 × 844. "Simulated" means the browser reported it because the test told it to; those items still need a phone. These results replace PARTIAL and "Not run" for the same numbers elsewhere in this file.

| # | Result | How it was tested |
|---|---|---|
| 3 | PASS (simulated offline) | "יוצרים אתגר" disabled, "צריך חיבור לאינטרנט כדי ליצור את האתגר."; works again online |
| 6 | PASS (simulated location) | Location asked once, only on create; a place 13 m away |
| 8 | PASS | The test position is not in the trip data on the device (27 records of the trip), not in local storage and not in the two server records read. Only the public place is stored |
| 10 | PARTIAL, finding 10 | Walking directions open. Three places in one mall: wrong destination name. A standalone place: right name, on phone and desktop |
| 11 | PASS (simulated location) | Point in the Negev, 0 places found: kind "פארק", Maps search link, no "נבדק ב-Google Maps" |
| 14 | PASS (simulated camera) | Rear camera first, flip and back, photo saved, retake replaces it |
| 15 | PARTIAL | A 5 s video from a file: preview, full screen, plays. Recording needs a phone |
| 16 | PASS | 51 MB: "הסרטון גדול מדי (עד 50 מ״ב)…". 95 s (simulated length): "הסרטון ארוך מדי (עד כדקה)…". The earlier photo stays |
| 17 | PASS (simulated cellular) | "ממתין להעלאה" on cellular, uploaded on Wi-Fi |
| 18 | PASS (simulated offline) | Photo kept offline, uploaded when back online |
| 21 | PASS | Row with day, place and "וידאו 0:05". After its local copy was deleted, a second tab downloaded the video from the cloud |
| 23 | PASS (two tabs, one account) | Create tapped at the same moment: the second got "being created", waited, and showed the same challenge. The quota was used once |
| 24 | PASS with a changed clock | An unfinished challenge is gone the next day and create is back. Real midnight: see below |
| 25 | PASS with a changed clock | 21, 22 and 23 December from the same point: 3 different places, 3 different titles |
| 26 | PARTIAL | Simulated server answer: "נגמרו הקריאות החכמות להיום. נסו מחר." The real limit was not reached (50 on qa, finding 11). The returned call after a failure is covered by the code only |
| 28 | PASS | "משימה משפחתית בשדה התעופה", TLV, first try, 0 location calls with location refused |
| 30 | PASS | Each create lowered the counter by exactly 1. Server records read for an ordinary day and an airport day: one challenge each |
| Finding 7 | PASS (simulated camera) | Worst case: challenge photo, Back from the camera, Bingo photo. Bingo cell found, challenge photo unchanged |

### On real phones (reported by the Product Owner, 22 December; phone models not given)

| Steps | Covers | Result |
|---|---|---|
| A. Home day, location refused | 27 | PASS |
| B. Ordinary day: location, directions, camera, flip, retake, Back then Bingo, video, waiting upload, full screen | 6, 10, 14, 15, 17, 18, 21, finding 7 | PASS. Google Maps showed the challenge's own place |
| C. Two phones, two accounts, create at the same moment | 23 | PASS |
| D. Departure airport on LY087 and LY084 in the Thailand trip (looked at only) | 28, 29 label | PASS. Airport names not given |

QA checked the saved data afterwards: A has its home challenge, B has a saved video that is no longer waiting, C has one challenge. B's challenge was not yet marked "ביצענו!"; that step passed in the browser (19).
28 and 29 were not repeated on a phone with location refused. They passed in the browser and use the same "no location" code as 27.

**New findings 9, 10 and 11:** steps, causes and evidence are in `QA_SUMMARY_FOR_DEVELOPMENT_1_4_ROUND2.md`.

**Test data:** new trips "QA שני מכשירים", "QA סוג מקום", "QA יום טיסה", "QA מכסה" and "QA אופליין", with test media only. 6 AI calls.

## Automated checks (branch `claude/1-4-qa-round1-fixes`)
- All 73 test files in `npm test`, all `node --check` files and `vite build`: pass.
- The three functions answer 401 when unsigned.
- Service worker does not register in this pane (known limit from the implementation report). Offline behaviour needs a phone.

## Not run
- **Real phone:** finding 10 for a place in a mall.
- **Real midnight:** 24.
- **Real limit:** 26.

**24 is set up (22 Dec, about 21:50, build `1.4-acc2ab91`).** New trip "QA חצות 22.12" (20–30 Dec): challenge "ציור משפחתי בסנטר" accepted and not finished. After midnight it must be gone from Today and "יוצרים אתגר" must be back. It used one more daily AI call (4 in total this session).
The trips prepared earlier for this check, and five other QA trips, were deleted by the owner (confirmed 22 Dec); not a bug.
**25 has started:** 22 Dec on "QA רגיל ב 22.12" is "טועמים עוגייה חדשה" / Soft cookies דיזינגוף סנטר.

## Test data
- The six "22.12" trips existed before this session; four already had a challenge from today.
- "QA בית ב 22.12" and "QA רגיל ב 22.12": one challenge each, created and done, with a test photo.
- "QA אתגר יומי 2": flight LY084 moved to 22 Dec and **restored to 21 Dec 16:30–20:00** (checked after a reload). Today's offer was declined.
- 4 of the shared daily AI calls used by this session.
- תאילנד 2027 and אתונה - יולי 2027 were not opened.
- Created for the phone checks: "QA טלפון א 22.12" (20–30 Dec, ordinary day, plan item at Dizengoff Center, four test participants, a Bingo board with test photos) and "QA טלפון ב בית 22.12" (23–30 Dec, so 22 Dec is its home day). No challenge created in either yet.
