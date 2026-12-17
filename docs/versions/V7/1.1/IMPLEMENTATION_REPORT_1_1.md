# Implementation report — Release 1.1

Version `1.1`, build id `1.1-defcf425` (HEAD `defcf42` on `version/V7`) at the time of writing; deployed to qa only. **Update:** 1.1 was never promoted on its own. Its changes shipped inside Release 1.2 (`1.2-b8409409`), which was promoted to Production on 2026-12-17 and pushed. See the addenda and "Promotion to Production" at the end of this report.

## What 1.1 is
No new features. The 14 fixes you approved from the HMI check (§6 of `HMI_CRITIQUE_1_1.md` has the before/after and every Hebrew string), plus the security commit `2d4fcbc` (made by another agent; see `SECURITY_FIXES_HANDOFF.md`), plus the one Hebrew message that commit still needed.

## Commits on `version/V7` since 1.0 (oldest first)
| Commit | What |
|---|---|
| `8d36740` | 1.1 kickoff files and the plan |
| `da347df`, `5540b73` | HMI critique, screenshots, second-reviewer section |
| `2d4fcbc` | Security: unsafe-link filter, per-account ceiling for "21 שאלות", trip check fails closed |
| `7702696` | HMI fixes H1, H2a, H2b, H3, M1–M7, M9, M10 (notes), version 1.1, `trip_check_unavailable` message, tests |
| `575dfaa` | M8: long game rules folded behind "איך משחקים" on every game page |
| `defcf42` | M10: "מסודר" → "אין יתרה פתוחה" |
| (docs commit after this report) | This report, QA brief, checklist, HMI §6, security handoff |

## Files touched
- `src/release-1-1.css` (new, loaded after `v4.css`): H1, H2b, M1, M2, M5, M8, M9. The pinned rules in `styles.css` (`.task-compact input{margin:8px}`) are untouched; the new block overrides them.
- `src/v5-app.js`: H2a, H3, M4, M6, M7, M8 (`gameDescription()`), M9 legend, M10 copy.
- `src/packing-suggestions-view.js`: M3 phrases. `src/operational-data.js`: Hebrew text for `trip_check_unavailable`.
- `package.json`: version 1.1; `tests/release-1-1.mjs` added to `npm test`.
- Older tests: 13 version pins widened from `1.0` to `1.[01]`; `release-1-0.mjs` accepts 1.0 or 1.1; two string pins updated on purpose (`v5-intake-reset.mjs` for the reworded consent sentence, `beta-0-9-5-4.mjs` for "אין יתרה פתוחה").

## Quality gate
`npm run check` (syntax checks, the whole test suite, production build): exit 0 on the final code. New file `tests/release-1-1.mjs`: 15 tests. Live verification on qa with `verify-site.mjs`: 11/11 files identical to the build, functions answer 401 when unsigned. Signed-in checks in the browser pane at 390 px (and 375 px for the header): see HMI report §6.

## What I could not check, and why
- **The real Smart Import review screen** (H2a/H2b/M5): I checked a throwaway copy of its markup in the live page. A real one costs an AI call from the shared pool and leaves a pending proposal to clean up.
- **M3 loader** was checked by rendering the real module, not live (an AI call).
- **PDF viewer, in-play game screens, offline and quota-failure states**: the pane cannot show a PDF, play games offline, or cut the network on purpose. They are on the phone checklist.
- **Tick boxes on Tasks and Packing**: same CSS class as Today and Shopping (both measured 44 × 44); not measured on those two screens.
- **Firestore rules emulator**: still not available (no Java), unchanged from 1.0.
- **Security commit**: I reviewed its handoff and re-ran the full suite; I did not re-read every line of its diff myself.

## Left for after the trip
M11–M16 and L1–L10 from the HMI report (not approved). Security items 4–9 of the other agent's review (CSP / frame-ancestors, save-time URL validation in `normalizeUrlInput()`, TIFF size check, Storage rules limits) are not fixed. Open question for you: are any legacy, unmigrated trips left? If none, the Netlify Blobs fallback can be removed, which closes the root of the "21 שאלות" ceiling gap.

## Decisions waiting for you
1. What should "היום" show for a trip that has ended (second reviewer's item 5)?
2. Push 1.1's commits? (I will not until you say "push it".)
3. Production stays on `1.0-a0e1432d`. 1.1 must not be promoted until the phone checklist is run and you say so.

## Addendum — Release 1.2 (code change: legacy Blobs fallback removed)
Commit `7b8b62d`, build `1.2-7b8b62d5` on qa, pushed to `version/V7`. Not promoted; Production is still `1.0-a0e1432d`.
- `registerOrVerifyTrip` (`smart-import-quota.mjs`): Firestore is now the only record. A trip Firestore does not have is refused with 404 `trip_not_found`; an error or missing token still fails closed with 503 `trip_check_unavailable`. The old Netlify Blobs first-writer-wins registration is gone. This closes the root of the "21 שאלות" ceiling gap. Done on the PO's confirmation that no unmigrated trips remain.
- New Hebrew message (`src/operational-data.js`): הטיול לא נמצא בשרת. פתחו אותו פעם אחת עם חיבור לאינטרנט כדי שיישמר, ונסו שוב.
- Version 1.2; eight older version-pin tests widened to accept 1.2; the 0.7.2 test that required the fallback now asserts it is gone; one new test in `tests/release-1-1.mjs`.
- Gate: `npm run check` exit 0; qa files 11/11 identical, functions 401 unsigned.
- **Not tested signed in:** the 404 path needs a trip that exists locally but not in Firestore. A trip created offline and never synced will now fail Smart Import and games with the new message. Open the Thailand trip once with a connection before travelling.

### 1.2 follow-up: tick boxes the first pass missed (commit `d555648`, build `1.2-d555648d`)
Measured on qa at 390 px: Packing, Tasks, review participant ticks and the ticket "נוצל" tick were already 44 px. Rows in `.processing-choice` groups (document intake choices, "קישור לפריטים נוספים" on an insurance item) were 13 px controls in 24 px rows; they are now 44 px-high rows with a 22 px control (`src/release-1-1.css`). The participant form checkbox "פעיל" now reads "בטיול" (M7 had missed it). Checked on a probe of the same markup, not on a real insurance item or the intake flow; both are on the phone checklist (10.11, 10.12).

### 1.2 QA round 1 fixes (build `1.2-95c13019`)
- **8.1** An account with no active invitation now sees a refusal screen (`main.js`, `renderNotInvited`). It refuses only on a positive "no active invitation" answer, so offline or an unreadable answer opens the app as before. The data was already protected by the rules and functions. Seen working with a non-invited account (PO screenshot).
- **5.2 / 5.3** Documents and photos kept no copy on the device. `openSource` now opens the device copy first, keeps a download, and keeps an upload; a file never opened online gets "הקובץ עדיין לא נשמר במכשיר — פתחו אותו פעם אחת עם חיבור לאינטרנט". Checked on qa with a simulated offline state; real airplane mode on a phone is still to do.
- **Background download** (`prefetchSources`): the trip's documents are downloaded one at a time after render, online only, not on cellular or data saver (iPhone Safari cannot report this, so it may download on cellular there), max 25 MB each, stored on disk only. On qa the store grew from 2 to 17 files in 35 seconds. Open the real trip once on Wi-Fi before travelling.
- Not touched: ניחוש הרגעים has no "איך משחקים" row (its text is under the 200-character cutoff), and the המתחזה reveal card text is still small. Both go to 1.3.
- **Documents counter:** Settings › אודות shows "N מתוך M מסמכים שמורים במכשיר" (only documents that uploaded are counted; a failed upload has no file to save).

## Promotion to Production — 2026-12-17
Release **1.2** (build `1.2-b8409409`, commit `b840940` on `version/V7`, pushed) was promoted to Production on the PO's explicit instruction, by deploying the same `dist` that qa had served.
- Production deploy ID: `6b2449f39864f6ea8f970ba3` (unique URL `https://6b2449f39864f6ea8f970ba3--familytripz.netlify.app`).
- Verified after promotion: 12/12 files on `https://familytripz.netlify.app` identical to the build; the three functions answer 401 when unsigned.
- Previous Production: `1.0-a0e1432d`, deploy ID `6b22621f92509d4198565ac7`. Rollback: `npx netlify api restoreSiteDeploy --data '{"site_id":"72aed09d-86e4-48f9-901d-0f52f6c16078","deploy_id":"6b22621f92509d4198565ac7"}'`
- Not yet run on Production: Smart Import as an Editor, and the refusal screen with a non-invited account (seen working on qa). The first phone round for 13.2 (unopened PDF offline) is to be re-run with the counter.
- Before travelling: every family phone opens the app once online (to update), and the Thailand trip is opened once on Wi-Fi until Settings › אודות shows all documents saved.
