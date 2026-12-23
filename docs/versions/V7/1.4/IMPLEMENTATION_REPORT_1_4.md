# Release 1.4 — האתגר היומי (the Daily Challenge): implementation report

**Status:** **on Production since 23 December 2026** (see "Promotion" at the end). Merged into `version/V7` and pushed.
**Current build:** `1.4-6552d8c4` (code commit `6552d8c`), qa deploy `6b2aead16b3705745aa902cd`. Docs commits come after it, so build from `6552d8c` to get this id. Earlier builds: `1.4-c15f1b55` (QA round 1), `1.4-ea49ac7c` (round 1 fixes; most of QA round 2).
**Deadline:** promoted by 2 January 2027, otherwise the Thailand trip stays on 1.3 and 1.4 waits on qa.
**Rollback after promotion:** restore the 1.3 deploy `6b2828c18a6319c4cb52d807` (Netlify → Deploys → Publish deploy). There is no on/off switch (see "Owner decisions").

## Commits (on top of `60d3e2f`; all pushed on `claude/1-4-qa-round1-fixes`)
| Commit | What |
|---|---|
| `308c117` | Server operation `generate_daily_challenge` (real places, one per trip per day, quota refund) + tests |
| `f90ddfb` | Places diagnostics note; two place types Nearby Search rejects removed (found live) |
| `ae2870c` | Client: model, Today card, screens, history, photo and video, first tile, 1.3 look-back link |
| `a550751` | Card placed under the hero block as in the mockup; text fixes |
| `41d5a76` | Home task the day before the trip; airport tasks on the first and last flight day |
| `ea49ac7` | QA round 1 fixes (findings 1, 2 and 4) + tests; see "QA round 1" below |
| `acc2ab9` | Round 2 finding 6: no day number for a day before the trip starts |
| `f0456cc` | Round 2 finding 7: a Bingo photo is never taken for the challenge's |
| `ed6f80c` | No daylight condition (owner decision) |
| `c80ca54` | Round 2 finding 8: Today never suggests the Daily Challenge |

## Owner decisions applied
1. **No on/off switch.** The kickoff asked for one; the Product Owner decided to leave it out ("ready with 1.4 on production with no risk, there is enough time"). No flag, no env var. Rollback is a deploy restore.
2. **Video cap 50 MB and about 60 seconds**, checked on the phone before saving. The existing Storage rule for `trips/{tripId}/sources/{sourceId}/{fileName}` has no type or size limit, so **no `storage.rules` change and nothing to publish**. Storage limits stay the deferred Part A #8.

3. **No daylight condition (22 December).** `BASE_SAFETY` is now "עם מבוגר, ובלי להתרחק מהקבוצה.", the "ליד איפה?" note starts "עם מבוגר, בלי מים…", and the AI is told not to mention the time of day. Do not add it back. Challenges created earlier keep their saved text.
4. **Today never suggests the Daily Challenge as the free-day game (22 December).** It has its own card. It stays the first tile in the games list.

## Home and airport days (added 21 Dec, owner request)
Decided with the Product Owner: AI task with no place on the home day; airports read from the flight items; first and last flight only.
- **Home day (the day before the trip's first day, see the rule below):** a readiness task around the house related to the trip. One AI call, **no Google call, no map link**. Safety line: "עושים את זה בבית, יחד עם מבוגר."
- **First flight day:** a task in the terminal, labelled with the departure airport from the flight's location (the part before an arrow or dash: "TLV → BKK" gives "TLV"; empty if the flight has no location, then it just says "שדה התעופה"). **Last flight day** (only when the trip has a second flight on a different day): same, at the airport that flight leaves from. Connections in between are ordinary days. Safety line: stay together in the terminal, no photos at security checks, no photos of strangers.
- The card and the game page show on these days even though they are outside the trip dates (not on any other day outside the trip). 
- **The home-day rule (the one rule, `challengeDay` in `src/daily-challenge.js`):** the home day is the day before the trip's first day. The first day is the first flight's day when that flight is on or before the trip start, otherwise the trip start. With no flights, it is the day before the trip start. So a flight on the evening before the trip dates makes that evening day one: it gets the airport task and the home task moves to the day before it. **Thailand 2027: 6 January home, 7 January airport (TLV), 26 January airport (BKK).**
- Both use one of the 10 daily AI calls (refunded on failure), the one-per-day marker and the same photo/video flow; built-in fallbacks exist (3 each) if the AI answer is invalid twice.
- Because there is no Places call, these days cost nothing on Google.
- The airport name is sent to the server (public information). It comes from the flight's location text; I have not seen the format on the Thailand flights, so check on a phone what the card says on the flight day and tell me if the location text is longer than an airport name.

## What was built
- **Server** (`netlify/functions/_shared/daily-challenge.mjs`, `game-content.mjs`): the AI is given only places Google actually returned (Nearby Search, 1 km, kid-suitable types, no bars, not closed, nothing already offered). A named place that was not returned is refused and the family gets a **kind of place** instead ("פארק", "מאפייה") with a Maps search. Taste challenges always carry "מבוגר מאשר את האוכל לפני שטועמים". Hebrew, four kinds (צילום / טעימה / יצירה / גילוי), one retry, then a built-in fallback.
- **One per trip per day:** a Netlify Blobs compare-and-swap day marker, claimed before the quota or any AI call. A second phone gets the finished challenge (no quota); a phone arriving while it is being made waits (409 `challenge_in_progress`, the client retries); a marker older than 90 s is treated as stale.
- **Quota:** one of the shared 10 daily AI calls per challenge, **refunded and the day released** on any failure after it.
- **Location is never stored:** it is held in one local variable for the single call, rounded to 3 decimals on the server, never put in the audit log, the stored record or state. Test pins it.
- **Client** (`src/daily-challenge.js` pure model, `src/daily-challenge-view.js` markup, glue in `v5-app.js`): Today card (only on a trip in progress), "ליד איפה?" (today's plan point chosen at random, or "לידנו עכשיו" — the permission prompt appears only then; refusal shows a message and offers the plan option), offer screen, challenge page with Google Maps directions (walking) and photo/video capture, done screen with the shared winner animation, the game page with "האתגרים שביצענו" (thumbnail, title, place · kind, day; tap for full screen), the game as the **first tile** with a status subline, and the 1.3 "מבט לאחור" link "האתגרים שביצענו" only when at least one is done.
- **Photos** reuse Bingo's rear-camera viewfinder (flip, fallback to the device picker), are shrunk, saved on the device first and uploaded at once. **Videos** use the phone's own camera; they are saved on the device and upload when the connection allows.
- **Video upload rule** = the same rule as 1.2's background document download: wait ("ממתין להעלאה") only when the browser says the connection is cellular or data-saver; where it cannot tell (iPhone Safari) the video uploads as soon as the phone is online. Say so to testers: on an iPhone, a video may upload over cellular.
- **Expiry:** a challenge not finished by midnight (trip time, i.e. the device date) is simply gone from "today"; the next day starts fresh. "לא היום" ends the day before or after the challenge exists; no second try that day.

## Google Places: SKU and cost
- One challenge = 1 Nearby Search (+ 1 Text Search only for the "לפי התכנית" option, to find the plan item's coordinates) + 1 AI call.
- The Nearby Search field mask includes `currentOpeningHours.openNow` (used to drop closed places and to show "פתוח עכשיו"), which bills the **Enterprise** SKU: about **$35 per 1,000 requests after the free monthly cap of 1,000**. The Text Search uses a minimal mask (id, name, location).
- Family usage (one per trip per day, a few weeks a year) stays inside the free cap. The cap is a Google Cloud billing matter for the Product Owner; I changed no billing settings.
- Kickoff discrepancy: it names the key `GOOGLE_PLACES_API_KEY`; the code and Netlify use `FAMILYTRIPS_GOOGLE_PLACES_API_KEY` (set for production, branch-deploy and deploy-preview). A stale unused `FAMILYTRIPS_V13_GOOGLE_PLACES_API_KEY` also exists; harmless.

## Verification
- `npm run check`: **EXIT 0**. New suite `tests/release-1-4.mjs`: 33 tests after QA round 2 (29 after round 1) (server rules, one per day, refunds, no repeats, location, client model, card states, Today regression, media rules, registration).
- Existing tests changed only where 1.4 legitimately changes them: version pins widened to include 1.4; the games-catalog test (the new tile is first; favourite pinned by id); the built-in-games sync test (one more game id); the icon test (nine games); a wording change to keep `partner/phone` words out of the client prompt slice.
- Live on **qa** (`verify-site.mjs`): 12/12 files identical, functions 401 when unsigned, build `1.4-c15f1b55`.
- Live run on the QA trip "טיול חדש" (Israel/Greece; **never** Thailand or Athens), dates temporarily set to 19–26 Dec and **restored to 10–16 Dec**:
  - Today card appears under the hero block; "ליד איפה?" with no plan items → plan option disabled; "לידנו עכשיו" with permission refused → message shown.
  - With a stubbed position in central Tel Aviv: a real named place ("אבולעפיה", 61 m, Google-checked), a taste challenge with the safety line; accept → photo (generated test image through the file input) → uploaded → "ביצענו!" with the winner animation → card shows done → game tile shows "היום: … · בוצע" → game page shows history with a thumbnail → survives a reload.
  - After restoring the dates (trip ended): **no card**, the 1.3 after-trip screen unchanged, plus the new look-back link "האתגרים שביצענו · אתגר אחד".
- Earlier live runs on qa: kind-of-place fallback when Places returns nothing; Nearby Search rejects `place_of_worship` and `fruit_and_vegetable_store` (removed).

## What I could not check (needs a phone)
- The real camera viewfinder and the native video capture (the pane has no camera): photo path was exercised through the file input.
- A real video on cellular waiting for Wi-Fi (rule is unit-tested; the browser's connection type cannot be faked in the pane).
- Two phones creating at the same moment (unit-tested with simulated concurrency; the live marker works on a single device).
- Midnight expiry live (unit-tested by date comparison).
- Offline create message on a real phone (logic tested).
- The "לא היום" and kind-of-place screens were not clicked live today (the QA trip's day was already used by the done run); both are covered by tests and the kind-of-place server path was verified live.
- Service-worker offline behaviour of the new screens: the pane cannot register the service worker (same on Production).

## Judgement calls to confirm
- The card sits right under the first (hero) block of Today as in the mockup. On a busy day the hero lists today's items, so the card can be below them.
- The history list also appears under the done screen, so "N בוצעו מתוך M ימים" can show twice on that screen.
- "Days so far" in "N בוצעו מתוך M ימים" counts the trip days up to today.

## QA round 1 — development response (build `1.4-ea49ac7c`, commit `ea49ac7`, on qa)

QA ran on 21 December on `1.4-c15f1b55`. `QA_RESULTS_1_4_ROUND1_V1.md` was not on origin, so this answers the findings as written in the correction prompt of 22 December.

| # | Finding | Result |
|---|---|---|
| **1 (High)** | Home and airport tasks ask for location (items 27, 28, 29) | **Fixed.** `dcCreate` skipped the location only for `'plan'`, so `'venue'` fell into the location branch. The decision now sits in one tested function, `challengeRequest()` (`src/daily-challenge.js`): a venue day returns before the location is ever touched and sends no `here` and no `plan`. **The server needs no point either** (read and tested): `buildChallengeContext` ignores `here` and `plan` when `venue` is set, and `runDailyChallenge` returns before any geocoding or Places call |
| **2 (Medium)** | The offer and the challenge page do not fit one phone screen (items 27, 13) | **Fixed at 390 × 844 for every day type, even with the longest text. At 375 × 667 typical tasks fit; the longest do not** (table below). The kind chip moved to the title row, the place is one block of text, the two offer buttons sit side by side, and the safety line and main buttons are in a bar that stays above the bottom navigation |
| **3 (Docs)** | Two different rules for the home day | **Fixed in the docs, code unchanged** (Product Owner, 22 December: home on 6 January). One rule, with the Thailand example, in this report, the QA summary and checklist item 27. A test pins 6, 7 and 26 January |
| **4 (Low)** | The refused-location message points to a disabled option (item 7) | **Fixed** (`locationMessage()`): the plan is suggested only when it has a place. Otherwise: "לא קיבלנו גישה למיקום. אפשר לאפשר מיקום בהגדרות הטלפון ולנסות שוב." and "לא הצלחנו לקבוע מיקום. בדקו שהמיקום מופעל בטלפון ונסו שוב." |
| **5 (Low)** | The done line has no "מתוך M ימים" on the home day (item 19) | **Code kept, by decision.** Checklist item 19 updated; a test pins the line |

### Finding 2: what fits
Longest text = the server's own limits: title 60 characters, task 360, place name 80, and the taste safety line. "Typical" is a short title and a task of about 75 characters; the built-in tasks are 62 to 97.

| Screen | 390 × 844 | 375 × 667 |
|---|---|---|
| Offer, typical | fits | fits |
| Offer, longest | fits | home fits; airport and ordinary days scroll 23–68 px. The full task, safety line and buttons are visible at once; only the place text is partly under the bar |
| Challenge page, typical | fits | fits |
| Challenge page, task of 180 characters | fits | fits, except a named place (9 px) |
| Challenge page, longest | fits | **does not fit:** scrolls 78–163 px and the end of the task is under the bar until you scroll. The safety line and buttons stay visible |
| Challenge page with a photo, task of 180 characters | fits | scrolls 15–79 px; the safety line and buttons stay visible |

- Sizes: task 16–17 px, safety line 14 px, buttons 44 px or higher. The task and the safety line are never shortened.
- On a small phone, or with a task over 120 characters, these helper lines are left out: "האתגר של היום מוכן", "קיבלתם אותו ב-…", "מה צריך…", "אתגר אחד ביום…". With a long task the empty third step ("מצלמים ומסיימים") is left out too; its buttons are in the bar.
- **Two visible changes that come with the fit:** on the challenge page the photo or video is now a small preview, and a tap opens it full screen (the viewer the history already used). The directions button says "איך מגיעים" (it still opens Google Maps, walking).
- Once a challenge has been done on the trip, "האתגרים שביצענו" is listed under the page as before, so there is something to scroll to; the challenge itself still sits on the first screen.
- Screenshots in `screenshots/`: `round1-fix-offered-longest-*`, `round1-fix-accepted-longest-*` (home, TLV, BKK, ordinary day) and `round1-fix-typical-*`, each at 390 × 844 and 375 × 667.

### How it was checked
- `npm run check`: **EXIT 0**; 5 new tests in `tests/release-1-4.mjs` (29 in all).
- The real app was run locally in Chromium with sign-in, the cloud data and the server answer **stubbed**. No real trip, account or AI call was used. On all three venue days a create with location refused, and with a location call set to throw, made the challenge with **0** location calls. The four location messages were read on screen. The 375 px and 390 px pages were also measured with an iPhone home-bar inset of 34 px; the bar follows it.
- **Not checked on a real phone.**

### Still open from the correction prompt
This was built in a cloud session with no access to Firebase or the audit and quota records, so items 2 to 5 were **not done**:
1. **Done:** `1.4-ea49ac7c` deployed to qa with `netlify deploy --alias qa --dir dist --no-build` (deploy `6b2a6d60de1352c88ee54778`). `verify-site.mjs` is not in the repo, so the same checks were made by hand: 12 of 12 served files identical to `dist`, the three functions answer 401 unsigned, Production still `1.3-0ffbe942`.
2. **Live run on a QA trip** set so today is its home day: create with location refused, and the phone never asks.
3. **Item 8** (no coordinates saved for the 21 December challenges). Code side only: the tests pin that the phone's location never reaches the returned challenge, the stored record or the audit entry. The live records were not read. Note for whoever reads them: a challenge does store the **found place's** coordinates, and for a plan-based one the rounded point of the plan item (`anchor`); neither is the phone's location.
4. **Item 30** (one AI call per challenge, none for "לא היום"). Code side only: the tests pin one quota use per created challenge, and "לא היום" makes no server call. If the model's first answer is invalid the server asks it once more; that retry is not counted against the daily 10. The 21 December records were not read.
5. **`departureAirport()` on the real LY087 and LY084 items** of תאילנד 2027 (read-only). Not read, so what it returns is unknown. It uses the ticket's saved airport name and code first, and otherwise the part of the location before an arrow or a dash.

## QA round 2 — changes (build `1.4-c80ca54f`, on qa)

Results: `QA_RESULTS_1_4_ROUND2_V1.md` (browser pane; phone checks still open).

| # | Finding | Cause | Fix |
|---|---|---|---|
| **6 (Low)** | The home day was listed as "יום 1", like the real first day | `dayNumber()` never returns less than 1 and `dayLabel()` always printed it | `dayLabel()` in `src/daily-challenge-view.js` prints a number only from the trip's first day |
| **7 (Medium)** | After leaving the challenge camera with Back, the next Bingo photo was lost without a message. From the code (not reproduced): with an accepted challenge that day it would replace the challenge's photo or video | The two games share one viewfinder; `cameraSink` stayed `'daily'` | `startBingoCapture()` in `src/v5-app.js` resets `cameraSink`. **Any new user of this viewfinder must set `cameraSink` when it opens the camera** |
| **8 (Low)** | Today suggested the Daily Challenge right above its own card | The suggestion took the first or favourite game | `todayView()` skips `DAILY_ID` |

- One new test for each finding and one for the daylight decision. Each finding's test fails on the old code.
- `tests/release-1-3.mjs` locks `todayView()` to 1.2 by a hash. Finding 8 was added to its list of approved changes; the hash itself is unchanged. Do the same for any later approved change there.
- **Gate:** all 73 test files, the `node --check` files and the build pass. The three functions answer 401 unsigned, 12 of 12 served files match `dist`, Production still `1.3-0ffbe942`.

### Building and deploying: two traps
1. **Never deploy with a linked `node_modules`** (a junction or symlink, for example in a git worktree). The function bundles then leave out their dependencies: the deploy succeeds, but every function answers **502**. This happened on qa for a few minutes on 22 December (deploy `6b2ad31fced7a4f9e645458a`). Run `npm ci` in the folder you deploy from, and after each deploy check that the three functions answer **401** unsigned.
2. **Run the tests on files with LF line endings.** With `core.autocrlf` on, a fresh Windows checkout or `git archive` gets CRLF, and 17 of the 73 test files fail because they match source text. Use `git -c core.autocrlf=false worktree add …`.
3. **A fresh worktree has no `.env.local`, so the build has no Firebase settings.** The build and tests pass, the file comparison and the 401 checks pass, and the app is a blank page (`auth/invalid-api-key`). This happened on qa on 22 December (deploy `6b2ae13f75500020ab389805`, replaced by `6b2ae28b4689b613459f0d5e`). Copy the file in for the build, remove it afterwards, check that `dist/assets/*.js` contains `family-trips-9aef4`, and open the deployed page once.

## Not done / deferred
Not merged into `version/V7`, not promoted. CSP enforcement, prompt-injection hardening, Storage limits (Part A #8) remain deferred as before.

## Findings 9, 10 and 11 (build `1.4-33dc8061`, on qa)

Request: `FIX_REQUEST_1_4_FINDINGS_9_10.md`. Nothing else changed.

- **9:** with the app on screen, "no user" is believed only after 3 seconds, and then the page reloads (ends on the sign-in screen, leaves no listener or trip data). A different account reloads at once, with the screen emptied first. **Differs from the suggestion:** a reload instead of calling `renderLogin()`, so no separate "draw the app again" safety net is needed. A real sign-out from another tab shows the trip for up to 3 more seconds.
- **10:** `directionsUrl()` sends the place name as the destination, with the place id; coordinates when the name or id is missing.
- **11:** both create screens say "…מתוך המכסה היומית המשותפת". The limit is unchanged. The line is in normal flow below the create button, so a second line cannot push the button.
- **Tests:** three new ones in `tests/release-1-4.mjs` (36 in all), each failing on the old code; the old link assertion updated. `npm run check`: EXIT 0. On qa: 12 of 12 files identical, three functions 401 unsigned, Production still `1.3-0ffbe942`.
- **Not run live:** two signed-in tabs (9), the three mall links in Google Maps (10), and the fit of the longer line at 375 × 667 (11).

## QA round 3: rest of 9, and 12, 13 (build `1.4-d4519eca`, on qa)

Request: `QA_SUMMARY_FOR_DEVELOPMENT_1_4_ROUND3.md`, approved by the Product Owner.

- **9:** when the same user returns after a "no user" moment, `main.js` sends `familytrips:user-returned` and the open trip is subscribed again (save baseline and open form kept). The listener error handler never redraws an open form, and says nothing while there is no user.
- **12:** a finished save advances `lastSyncedSnapshot` only if its trip is still the open one.
- **13:** switching or starting a trip resets the challenge's create screen (not a create that is in progress).
- **Tests:** 39 in `tests/release-1-4.mjs`; the new ones fail on the old code. `npm run check`: EXIT 0. On qa: 12 of 12 files identical, functions 401, bundle contains the project id, app opens.
- **Live on qa (9 only):** with a trip and an open form, 6 loads of a second tab gave 2 "no user" moments; the typed text stayed and an item added afterwards in the second tab appeared in the first. **12 and 13 were not run live.**
- **Seen, not changed:** a challenge still being created when the trip is switched is saved to the trip that is open when the answer arrives (from reading `dcCreate`; not reproduced).

## QA round 4: findings 14 and 15 (build `1.4-6552d8c4`, on qa)

Request: `QA_RESULTS_1_4_ROUND4_V1.md`, both approved by the Product Owner. One commit each, so either can be reverted alone.

- **14** (`c837984`): a create belongs to the screen it started on. After a trip switch its answer or error changes nothing, `busy` is cleared at once, and a late request does not touch a create running in the second trip. Tapping create again in the first trip gets the same challenge from the server.
- **15** (`6552d8c`): both `setPersistence()` calls are removed; `getAuth()` keeps the sign-in in IndexedDB. The offline start waits on `onAuthStateChanged` alone. Two older tests required the call and were changed (`smoke.mjs`, `v7-2-firestore-migration.mjs`).
- **Tests:** 41 in `tests/release-1-4.mjs`; `npm run check`: EXIT 0. On qa: 12 of 12 files identical, functions 401, bundle has the project id.
- **Live on qa:** the browser already signed in on `1.4-d4519eca` stayed signed in after the update and a second reload. **Not run live:** 14; sign-out with two tabs; browser restart; offline start from the home screen; a phone.
- **Seen, not changed:** a tab that was started offline does not subscribe to sign-in changes until it is reloaded, so it would not notice a sign-out elsewhere (from reading `start()`; same as before).

## Promotion to Production (23 December 2026, on the owner's "promote 1.4 to production")
- `restoreSiteDeploy` of the tested qa deploy `6b2aead16b3705745aa902cd` (`1.4-6552d8c4`); no rebuild.
- After: 12 of 12 served files identical to the tested build, three functions 401 unsigned. No signed-in or phone check on Production.
- Rollback: publish the 1.3 deploy `6b2828c18a6319c4cb52d807`.
