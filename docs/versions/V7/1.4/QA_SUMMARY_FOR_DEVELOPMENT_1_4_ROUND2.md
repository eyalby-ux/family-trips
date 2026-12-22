# Release 1.4 — QA round 2: summary for the development agent

**From:** QA agent, 22 December 2026. **Build tested:** `1.4-c80ca54f` on qa. **Production:** `1.3-0ffbe942`.
**QA changed no code.** Findings 9, 10 and 11 are open. Do not start on them until the Product Owner approves.
Full results: `QA_RESULTS_1_4_ROUND2_V1.md`, section "Second session".

## Open findings

| # | Severity (suggested) | Finding | New in 1.4? |
|---|---|---|---|
| 9 | Medium | The app goes blank, or jumps to the sign-in screen, when it is opened in a second tab | No. `src/main.js` last changed in 1.2, so Production should have it too (not tested there) |
| 10 | Medium | "איך מגיעים" opens Google Maps on a different destination name | Yes |
| 11 | Low | The app says "מתוך 10 היומיות", but the limit on qa is 50 | The text is new in 1.4 |

### 9. Blank app when a second tab opens
- **Steps:** open qa in tab A, signed in. Open or reload qa in tab B. Look at tab A without touching it.
- **Result:** in 2 of 3 loads of tab B, tab A lost its screen and showed sign-in for about 1 second. The app then came back only because a data update happened to redraw it. Once, before these three loads, tab A stayed blank: only the account bar, `#app` empty, user still signed in.
- **Expected:** tab A does not change.
- **Cause, from the code:** the sign-in state goes to "no user" and back to the user. That fits `setPersistence()` in tab B rewriting the shared sign-in record (not proven). `renderLogin()` empties `#app`. On the way back `renderApplication()` does not draw the app again, because `appLoaded` is already true.
- **Risk:** an open form in tab A is lost. A reload brings the app back.
- **To consider:** redraw the app when the user returns and `appLoaded` is true, and do not clear the screen on a short "no user" state.

### 10. "איך מגיעים" shows another business
- **Steps:** accept a challenge at a place inside Dizengoff Center and tap "איך מגיעים".
- **Result (Google Maps on desktop, 3 of 3 places):** walking directions open, but the destination has another name:

| Challenge place | Google Maps shows |
|---|---|
| הסטודיו בסנטר, סטודיו לאומנות של נטע כנפי | ד"ר גב, דיזנגוף 50 |
| Soft cookies דיזינגוף סנטר | ד"ר גב, דיזנגוף 50 |
| Japanese Alliance Church of Tel Aviv | דיזנגוף סנטר/דיזנגוף |

- **Expected:** the destination is the place the challenge names.
- **Cause:** `directionsUrl()` in `src/daily-challenge.js` sends `destination=<lat>,<lng>`. Google Maps then uses the coordinates and ignores `destination_place_id`.
- **Checked:** the same link with the place **name** in `destination` and the same `destination_place_id` opens the right place (tested with Soft cookies).
- Matters most in malls and markets, where many places share one address. Not yet checked in the Google Maps phone app.

### 11. The daily limit in the text is not the real one
- The server on qa answers `quota: {limit: 50}`. The create screen always says "משתמש בקריאת AI אחת מתוך 10 היומיות" (`src/daily-challenge-view.js`, two places).
- The value comes from `FAMILYTRIPS_SMART_IMPORT_DAILY_QUOTA`. The Production value is hidden and was not read.
- **Product Owner decision:** set the limit to 10, or remove the number from the text.

## Closed
- Findings 1 to 8: fixed or as decided. The worst case of finding 7 was run live with a simulated camera: Bingo got its photo and the challenge photo did not change.
- No daylight: six new challenges, their safety lines and "ליד איפה?" have no "אור יום" or "שעות היום".

## Passed in this session
3, 6, 8, 11, 14, 16, 17, 18, 21, 23, 25, 28, 30, and the message of 26. How each was tested, and what was simulated, is in the results file.

## Known limit, not a bug
Places that Google reports as closed are dropped. A place **without opening hours** in Google can still be offered and may be closed. The app does not tell the family.

## Still open for QA
- 24 at the real midnight.
- On real phones: camera, native video, location prompt, cellular, offline, Google Maps app.
- The airport label on the real Thailand flights.
