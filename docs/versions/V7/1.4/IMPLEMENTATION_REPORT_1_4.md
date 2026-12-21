# Release 1.4 — האתגר היומי (the Daily Challenge): implementation report

**Status:** built, tested, deployed to **qa** only. Not pushed. Not on Production.
**qa build:** `1.4-41d5a764` (code commit `41d5a76`; the home/airport days below came after the first build `1.4-a5507515`). Docs commits come after it, so they do not change the build id.
**Deadline:** promoted by 2 January 2027, otherwise the Thailand trip stays on 1.3 and 1.4 waits on qa.
**Rollback after promotion:** restore the 1.3 deploy `6b2828c18a6319c4cb52d807` (Netlify → Deploys → Publish deploy). There is no on/off switch (see "Owner decisions").

## Commits (local, `version/V7`, on top of `60d3e2f`)
| Commit | What |
|---|---|
| `308c117` | Server operation `generate_daily_challenge` (real places, one per trip per day, quota refund) + tests |
| `f90ddfb` | Places diagnostics note; two place types Nearby Search rejects removed (found live) |
| `ae2870c` | Client: model, Today card, screens, history, photo and video, first tile, 1.3 look-back link |
| `a550751` | Card placed under the hero block as in the mockup; text fixes |
| `41d5a76` | Home task the day before the trip; airport tasks on the first and last flight day |

## Owner decisions applied
1. **No on/off switch.** The kickoff asked for one; the Product Owner decided to leave it out ("ready with 1.4 on production with no risk, there is enough time"). No flag, no env var. Rollback is a deploy restore.
2. **Video cap 50 MB and about 60 seconds**, checked on the phone before saving. The existing Storage rule for `trips/{tripId}/sources/{sourceId}/{fileName}` has no type or size limit, so **no `storage.rules` change and nothing to publish**. Storage limits stay the deferred Part A #8.

## Home and airport days (added 21 Dec, owner request)
Decided with the Product Owner: AI task with no place on the home day; airports read from the flight items; first and last flight only.
- **Day before the trip (start date minus one):** a readiness task around the house related to the trip. One AI call, **no Google call, no map link**. Safety line: "עושים את זה בבית, יחד עם מבוגר."
- **First flight day:** a task in the terminal, labelled with the departure airport from the flight's location (the part before an arrow or dash: "TLV → BKK" gives "TLV"; empty if the flight has no location, then it just says "שדה התעופה"). **Last flight day** (only when the trip has a second flight on a different day): same, at the airport that flight leaves from. Connections in between are ordinary days. Safety line: stay together in the terminal, no photos at security checks, no photos of strangers.
- The card and the game page show on these days even though they are outside the trip dates (not on any other day outside the trip). The home task is the day before the first flight day. If the first flight is on the evening before the trip dates, that evening is day one: it gets the airport task and the home task moves to the day before it. No flights at all: the day before the trip is the home day.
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
- `npm run check`: **EXIT 0**. New suite `tests/release-1-4.mjs`: 22 tests (server rules, one per day, refunds, no repeats, location, client model, card states, Today regression, media rules, registration).
- Existing tests changed only where 1.4 legitimately changes them: version pins widened to include 1.4; the games-catalog test (the new tile is first; favourite pinned by id); the built-in-games sync test (one more game id); the icon test (nine games); a wording change to keep `partner/phone` words out of the client prompt slice.
- Live on **qa** (`verify-site.mjs`): 12/12 files identical, functions 401 when unsigned, build `1.4-a5507515`.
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

## Not done / deferred
Not pushed, not promoted. CSP enforcement, prompt-injection hardening, Storage limits (Part A #8) remain deferred as before.
