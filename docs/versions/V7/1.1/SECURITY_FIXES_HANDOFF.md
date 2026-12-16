# Handoff: security fixes from code review 1 (for the main development agent)

**Repository:** `C:\Projects\FamilyTrips\family-trips-repository`
**Base:** Release 1.0 code (`85d8a54`). HEAD is now `5540b73` (docs-only commits for 1.1 were added since; no code overlap).
**State:** committed as **`2d4fcbc`** on `version/V7`, as one separate commit on top of `5540b73`. Not pushed, versioned or deployed.
**Full review:** `C:\Projects\FamilyTrips\FAMILY_TRIPS_ALPHA_0_6_3_DETERMINISTIC_ENV_RESET\REVIEW.md` (9 findings, in Hebrew: what each one is, where it is, how severe, and how to fix it).

> Review it with `git show 2d4fcbc`. The commit is local only; push it with your next push to `version/V7`.

---

## What was fixed

| Review # | Finding | Severity | Fix |
|---|---|---|---|
| 1 | Stored XSS through `javascript:` links | Medium | One render-time link guard |
| 2 | AI-cost quota bypass in "21 שאלות" using made-up tripIds | Medium | Per-account ceiling on top of the per-trip one |
| 3 | `registerOrVerifyTrip` fell back to legacy Blobs on Firestore *errors* | Low | Fail closed (503) unless Firestore says `not_found` |

Findings 4–9 (SSRF range gaps, TIFF decompression bomb, no CSP/frame-ancestors, prompt-injection hardening, Storage size/type limits, admin-delete input validation) are **not fixed**. They are described in REVIEW.md.

---

## 1. Stored XSS through `javascript:` links

**Problem.** `esc()` encodes HTML but does not check the URL scheme. Fields such as `item.website`, `item.details.canonicalPlace.googleMapsUri`, `task.link` and `source.url` are rendered into `href`. Firestore rules don't validate subcollection fields, so any trip Editor (writing through the SDK), a JSON/QR import, or an AI draft built from a hostile document can store a `javascript:` value. The worst path is `detailView()`'s `link()` helper (`v5-app.js` ~2312). It adds `target="_blank"` only for http(s), so a `javascript:` location link runs in the same tab, in the victim's session.

**Fix.**
- `src/operational-data.js`: new export `isSafeHref(raw, base)`. It resolves the value with `new URL` and allows only `http:`, `https:`, `tel:`, `mailto:` and `blob:` (receipts and photos use `blob:`). Relative links like `#x` and `/path` resolve against the page and stay allowed.
- `src/v5-app.js`: `isSafeHref` is imported, and directly after the main render (`document.querySelector('#app').innerHTML=…`, ~line 3184) a loop removes the `href` from every `#app a[href]` that fails the check.

**Why at render and not at each call site.** All screens, modals included, go through that one `innerHTML` write. A guard there covers every current and future link. Several existing tests pin the exact `href="${esc(item.website)}"` source strings (`beta-0-8-phase-2-2`, `-2-3`, `-3-1`, `beta-0-9-1`), so changing the call sites would have meant rewriting those tests. The other `innerHTML` writes (winner animation, Bingo camera, more-menu copied from an already-sanitized template, `main.js` auth screens) render no user-controlled links.

**Not done, but recommended:** validating on save as well. `normalizeUrlInput()` in `src/ingestion.js:458` still stores `javascript:…` unchanged. The render guard makes the stored value harmless, but it is still stored.

## 2. AI quota bypass in "21 שאלות"

**Problem.** `twentyOne()` in `game-content.mjs` counted only per trip (`gamequota` for 10 games/day, `gamecalls` for 600 calls/day). `registerOrVerifyTrip` registers any tripId that Firestore returns 404 for as a new legacy Blobs trip (first writer wins). So an invited account could send a fresh UUID per request and get unlimited OpenAI calls. The pick-a-secret step makes up to 2 model calls before `consumeGame()`, so a counter that is only charged after the call can't stop it either.

**Fix.**
- `netlify/functions/_shared/smart-import-quota.mjs`: new `readAccountCounter(prefix, user)` and `consumeAccountCounter(prefix, user, limit, code, message)`. They use the same compare-and-swap counter as the trip counters, keyed `${prefix}-user/{day}/{hash(emailHash)}`.
- `netlify/functions/_shared/twenty-one.mjs`: new `ACCOUNT_TRIPS_PER_DAY = 3` and `withAccountCeiling(trip, account, limit)`, which wraps the per-trip allowance:
  - `used()` reports the trip as fully used once the **account** has used `limit × 3` games. This stops the pick step **before** its model call.
  - `consumeGame()` charges the trip counter and then the account counter (ceiling `limit × 3`, i.e. 30 with the default limit of 10).
  - `consumeCall()` charges the trip counter and then the account counter (ceiling `600 × 3 = 1800`).
  - The returned counter (and so the "remaining" number the family sees) is still the per-trip one. There is no UI change.
- `netlify/functions/game-content.mjs`: `twentyOne()` builds `tripAllowance` (same as before) and `accountAllowance`, then passes `withAccountCeiling(tripAllowance, accountAllowance, limit)` to `runTwentyOne`.

The factor 3 is a fixed constant, marked with a `ponytail:` comment. Make it an env var if families really play on more than three trips in a day. The other AI operations (trivia, pantomime, story words, imposter, packing, Smart Import) already use the per-account `consumeDailyQuota` and are unchanged.

## 3. Fail-open to legacy Blobs on Firestore errors

**Problem.** `registerOrVerifyTrip` fell through to the Blobs first-writer-wins check for `error` (5xx/429) and `unavailable` as well as `not_found`. That contradicted the function's own comment that a migrated trip never falls back.

**Fix.** In `smart-import-quota.mjs`, after the `forbidden` check, any status other than `not_found` now throws `503 trip_check_unavailable`. I left the `not_found` fallback in place because legacy, unmigrated trips still need it and `tests/v7-2-firestore-migration.mjs` pins it. Removing that fallback completely would also close the root cause of #2. That is a product decision: are any unmigrated trips left?

**Client impact:** a new error code `trip_check_unavailable` (503) can reach the client during a Firestore outage. The client error dictionary (`src/operational-data.js` ~line 673, where `trip_not_owned` lives) has no Hebrew text for it, so users would see the generic fallback. Add a message if you want one.

---

## Tests

- **New:** `tests/security-review-1.mjs`, 5 behavior tests, added at the end of the `npm test` script in `package.json`:
  1. `isSafeHref` rejects `javascript:` (mixed case, leading space, embedded tab, percent-encoded), `data:`, `vbscript:` and `file:`, and accepts https, http, tel, mailto, blob, `#` and relative links.
  2. The render guard sits directly after the `#app` render (source position check).
  3. `registerOrVerifyTrip` with a mocked Firestore 500, and with no token, rejects with 503 and never reaches Blobs.
  4. When the account's game ceiling is reached, `runTwentyOne` pick-secret rejects with 429 **without calling the model**.
  5. `consumeGame` and `consumeCall` charge both the trip and account counters with the right ceilings, and `game-content.mjs` wires `withAccountCeiling`.
- **Results:** full `npm test` exits 0 (all suites, including the new one). `npm run build` succeeds.
- **Browser check:** on the dev server, `isSafeHref` plus the removal loop ran against real DOM anchors. `javascript:alert(1)` and ` JaVa&#9;Script:alert(1)` lost their `href`; `https:`, `tel:` and `#x` kept theirs.

## Not verified

- The signed-in screens running the new guard. Local sign-in is blocked, because the Firebase key rejects the `localhost` referrer.
- The Netlify Functions in a real Netlify runtime (Blobs, Firestore REST).

**Check in QA after deploy:**
- The item detail "אתר" and "מיקום" links, the task links, the source links, the Spotify/YouTube links in "מזכיר לי", Trivia's "קרא עוד", the `tel:` links, and receipt/photo `blob:` previews all still open.
- A full "21 שאלות" game works and the remaining-games count is unchanged.

## Suggested next steps

1. Decide where this lands. The repo ships numbered versions, and Release 1.1 has kicked off, so this could become 1.0.1 or part of 1.1. Add the usual release note and a version test.
2. Add a Hebrew message for `trip_check_unavailable`.
3. Optional hardening, in order: CSP plus `frame-ancestors` in `netlify.toml` (#6, roll out as Report-Only first), save-time URL validation in `normalizeUrlInput`, a size check before TIFF decoding (#5), and Storage rules size/type limits (#8).
