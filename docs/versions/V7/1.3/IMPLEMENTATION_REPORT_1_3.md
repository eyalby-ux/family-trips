# Release 1.3 — Implementation report

**Build on qa:** `1.3-5d0b8336` (qa only; **not** promoted, **not** pushed). Base `b29332c` (Production runs `1.2-b8409409`).
**Gate:** `npm run check` exit 0 (28 test files, `tests/release-1-3.mjs` has 14 tests). `verify-site.mjs` on qa: 12 of 12 files identical to `dist`.
**Deadline reminder:** promoted by 31 December 2026, or the trip stays on 1.2 and 1.3 waits on qa.

## Commits (local, on `version/V7`, after `b29332c`)

| Commit | What |
|---|---|
| `de04597`, `26a061c` | 1.3 kickoff files; Part A proposal (docs only) |
| `9fdebdc` | Scaffold: version `1.3`, `tests/release-1-3.mjs` added to `npm test`, older version pins widened, pins updated for L4/L7/B1 |
| `7a1e4c0` | **Part B** |
| `8a180c5` | **Part C** (L1, L2, L3, L4, L6, L7, L9) |
| `73381e8` | **Part D** (Today after the trip) |

Each part's code is its own commit, so any part can be reverted alone. The tests for all parts sit in the scaffold commit and `tests/release-1-3.mjs` at the tip, so reverting a part also means removing its tests (the Part D "not ended = 1.2" test included).

## Part A — code-review findings 4–9 (approved by the PO 2026-12-17: "go with your recommendations")

Built: **#4, #5, #9, #6(a) and #6(b)**. **Left for after the trip:** #6(c) enforce the CSP, #7 prompt-injection hardening, #8 Storage limits (needs the PO's console step; I have not run the read-only check of the largest file yet).

| Commit | Item | Result |
|---|---|---|
| `af76e46` | #4 SSRF | `isPrivateIp()` unwraps `::ffff:` (dotted and hex), NAT64 `64:ff9b::/96` and IPv4-compatible addresses to their IPv4; refuses `100.64.0.0/10` and `198.18.0.0/15`. 22 addresses tested (private and public) |
| `5d0b833` | #5 TIFF | declared width × height read from the tags and refused above 40 MP (422, before `decodeImage`); a normal TIFF still converts; tests for all Part A items are in this commit |
| `3d80c5e` | #9 admin delete | `targetEmail` must match one plain address (no `/`, space, second `@`; `+` and subdomains fine); a 500 returns a generic message |
| `bc62310` | #6a/#6b | `X-Frame-Options: DENY` + `Content-Security-Policy: frame-ancestors 'none'` enforced; full policy as `Content-Security-Policy-Report-Only` |

Live on qa `1.3-5d0b8336`: the three headers are served. **CSP check:** in the pane, a deliberate off-policy request was reported as a violation (so the policy is active); opening Timeline, Trip Center, Games and Today produced **no other violation**, and every origin the page loaded (Firestore, Identity Toolkit, Google Fonts, Google profile image, own files) is inside the policy. **Not covered:** the sign-in popup itself, PDF/OCR (jsDelivr + worker), Maps/YouTube/Spotify links (those open as links, not loads). The pane does not print Report-Only messages to its console, and phones cannot show a console, so the policy stays Report-Only until someone has checked those paths.

## Part B — QA leftovers

- **B1** The closed "איך משחקים" row shows on every game page that prints rules (the 200-character cutoff is gone).
- **B2** Imposter reveal card: label 22 px, word 56 px, one rule for the imposter screen and the player screen (the 0.9.8 rule stays: identical screens; long words wrap, never cut). The base rule in `styles.css` is untouched (pinned); the override is in `release-1-1.css`.

## Part C — Low items

| # | Result |
|---|---|
| L1 | Hebrew comma ", " everywhere (7 places); no Arabic "،" left in the source |
| L2 | Timeline overview text (`tl-stat-l`, `tl-stays-names`, `tl-lane-text`, `wk-more` incl. "+3") 13 px. Stay chips: tap area 44 px high (already) and now 14 px wider each side (`inset:-9px -7px`). The chip's own label stays 11.5 px — it sits inside a chip drawn on the timeline bar; making it 13 px would break the bar layout. Say if you want it bigger anyway |
| L3 | Documents filter chips fade at the cut edge (mask) so the row looks scrollable |
| L4 | Settings row "מחיקה" → "מחיקת הטיול" |
| L5 | Already done in 1.2 (documents counter in Settings › אודות) |
| L6 | Wording chosen (gender-neutral): expenses empty: "אין הוצאות עדיין. כדי להוסיף: כפתור ההוספה (+) בתחתית המסך, ואז "הוצאה"." · transfers empty: "עדיין לא סומנו העברות. כשמעבירים כסף, אפשר לסמן כאן שההעברה בוצעה." |
| L7 | Smart Import wait screen: the disabled "המשך" is gone; "אין צורך לסגור את המסך" → "אפשר להמתין כאן." in Smart Import, Trivia and Pantomime |
| L8 | **Not reproduced.** The source has no "קניה" spelling; every screen already reads "קניות" / "מקומות קניות" / "רשימת קניות". Nothing changed |
| L9 | One icon per game from the existing icon set: סיפור בהמשכים = book, 21 שאלות = info, בינגו = checklist, טריוויה = world, פנטומימה = users, מזכיר לי = music, ניחוש הרגעים = camera, המתחזה = eye. **Approved by the PO 2026-12-17** (they were committed before being shown; the PO accepted them). A change is a one-line map (`GAME_ICON_NAMES`). The suggested-game tile on Today keeps the dice, so a trip that has not ended looks exactly as in 1.2 |
| L10 | **Dropped by the PO 2026-12-17.** Nothing built |

### L10 — Timeline first screen (proposal, dropped by the PO)
Today the first screen of Timeline is the trip overview: a strip ("יום N מתוך M" / "הטיול מתחיל בעוד N ימים" / "הטיול הסתיים"), three stat tiles, the stays lane, then the mode switch. Proposal: when the trip is in progress, open Timeline on the **current day** (day mode, today's date), with the overview one tap away ("טיול"). Before the trip or after it, keep the overview. Reason: during the trip people ask "what is today", not "how long is the trip". Small (the initial `timelineMode`/`timelineCursor` in `route()`), but it changes a habit on the Thailand trip, so I did not build it. **Screenshots of today's screen and of the proposal were not produced.** Dropped; Timeline stays as in 1.2.

## Part D — Today after the trip

Shown when the open trip has an end date and today is after it (no time limit). No end date = unchanged.

- **Header:** "ברוכים השבים מ{יעד}" (one destination country; several or none → the trip's name), "הטיול הסתיים אתמול" / "לפני N ימים", dates · days · participants (only those marked "בטיול").
- **"נשארו N דברים לסגור"** (only rows that apply; "הכול סגור" when none): להתחשבן (open balances from `balances()`, 0.9.5.4; at most 2 lines then "+N"; total on the chip; tap → Expenses, grouped by participant), הוצאות בלי קבלה (tap → Expenses list), משימות פתוחות (tap → Tasks).
- **Receipts row:** the Expenses list **cannot filter by receipt**, so the tap opens the full list unfiltered. Adding a filter would be a change to the Expenses screen; I left it out.
- **מבט לאחור:** hotels, flights, expenses total (₪), saved Bingo boards (count), saved stories (count). Empty parts are left out. Links open the game page.
- **Next trip:** the nearest trip that has not ended; "הטיול הבא · בעוד N ימים" / "מחר" / "מתקיים עכשיו"; tap switches trip; the app never switches by itself.
- Nothing is deleted, archived or locked. Read-only screen; offline works (all data already on the device).
- **Regression pin:** a test hashes the 1.2 `todayView` and proves the 1.3 one is identical apart from the one-line guard (and the L1 comma). A trip that has not ended (before, during, no dates) gets no after-trip model, so Today, Timeline and everything else render exactly as in 1.2.

**Checked live on qa (390 px, build `1.3-73381e80`)** on the existing past-dated "QA Test Trip" (Israel, 1 Oct–1 Nov 2026): header "לפני 46 ימים", 2 rows to close (settle with "+2", open tasks 4; no unreceipted expenses so that row correctly absent), 4 hotels · 2 flights · ₪395, 1 Bingo board, 7 stories, next-trip card "מתקיים עכשיו". Settle tap → Expenses grouped by participant (found a bug in the first build where the grouping was reset by `route()`; fixed in `73381e8`). Switching to the in-progress trip showed the ordinary Today (no after-trip screen).

**Not checked live:** "הכול סגור", no expenses, no stories/Bingo, no next trip, "אתמול" (the QA account has one past trip; these states are covered by unit tests on the model, listed in `QA_PHONE_CHECKLIST_1_3.md` for the phone). No 390 px screenshots were committed (the pane's top bar shows the account's name and email; the cropped captures are in the session only). Airplane-mode check is on the phone checklist.

## What couldn't be checked
- Part A items (not started). Firestore emulator (no Java).
- Part D states listed above; screenshots for Part B before/after, L2, L3, L7, L9.
- The pane cannot render PDFs or answer `confirm()`.

## Rollback
Production already runs `1.2-b8409409` (deploy `6b2449f39864f6ea8f970ba3`). If 1.3 is promoted and goes wrong:
`npx netlify api restoreSiteDeploy --data '{"site_id":"72aed09d-86e4-48f9-901d-0f52f6c16078","deploy_id":"6b2449f39864f6ea8f970ba3"}'`

## QA round 1 — development response (build `1.3-9f1f882a`, commit `9f1f882`, qa only, not pushed)

| QA finding | Result |
|---|---|
| **7 (High)** expenses gone after marking a transfer | **Not fixed; not reproduced.** Checked read-only in Firestore: both "טיול חדש" trips have **no expense documents at all** (the QA trip has one transfer of ₪30, synced 33 s after it was created). The ₪30 on Today is just that lone transfer with no expenses behind it. Nothing in the code removes expenses when a transfer is marked (only the explicit "delete expense" action and the sync diff do). Repro attempt on the QA trip, one session, signed in: added an expense (₪60, no receipt), then marked a ₪50 transfer done → the expense stayed in the list, in Firestore and after a full reload, and Today updated correctly. So the loss needs something else: the expenses deleted by hand, or a **second device/session** (phone plus browser) writing from an older copy of the trip (sync deletes any record missing from the writing device's copy). **Need from QA:** the exact order of steps and which device did what between creating "QA הוצאה 1/2" and the transfer. Left in the QA trip by this test: one expense "QA בדיקה 7" (₪60) and one transfer (₪50) |
| **26d (High)** review note squeezed | Fixed by guess, **please re-test on the phone**: the review warning row (`warning-row`: text plus a "התעלמות"/confirm action) now wraps, the text takes the full width and the action drops below instead of squeezing it. I had no screenshot, so this is the only element in that screen with that symptom |
| **26c** link text runs off the card | Fixed: long links/file names wrap inside the "שיוך המסמך למשתתפים" card |
| **19** hotels chip 0 | Fixed: the chip counts hotels that have a date but no check-out (QA's four hotels), never fewer than real stays; a hotel outside the trip dates is not counted |
| **cache** stale "מתקיים עכשיו" | Fixed: the trips list used by the next-trip card is updated on every save |
| **18** arrow between destinations | Fixed: header uses ", " like Today. (This replaces the 0.7.4 route arrow, pinned test updated) |
| **16** rules rows | Fixed: המתחזה and 21 שאלות now have the closed "איך משחקים" row (checked live on qa). The "ⓘ" that did not open anything was the **game icon** I chose for 21 שאלות in L9; it is now a wand, so no icon looks like a help button |
| **7e** next-trip card width | Fixed (checked live: hero, rows and next-trip card have the same left edge and width) |
| **suggestion** chevron on "איך משחקים" | Done on every game page (CSS chevron that rotates when open). Not matched against the mockup link (could not open it) |

Tests: `tests/release-1-3.mjs` 20 tests; full gate exit 0.
Still for QA/dev: 7 re-test after the cause is known; 11, 15, 28 as listed in the handoff. The failed "https://www.example.com/" document in the QA trip is still there (needs a manual delete; the pane cannot answer the confirm dialog).

## QA round 2 / owner reports of 19 Dec — development response (build `1.3-2824565f`, qa only)

| Item | Result |
|---|---|
| **I-1 / I-2 (High)** Imposter button cut off by the bottom bar | Fixed, checked live at 390×700 and 360×560 with a 27-character word. The screens keep room below (bar height plus the phone's inset), the primary button stays just above the bar while scrolling (`bottom:98px + inset`: the bar measured 87 px), the secret card is shorter and a long word/hint shrinks (`.long`, clamp). The pane is not an Android phone: **please re-test on the phone** (words screen, reveal screen, long word, long name) |
| **F-1 / F-2** Imposter clue | Built. Setup has "עם רמז" (default) / "בלי רמז" with the two helper texts. Without a clue the imposter's private screen says "אתם המתחזה" / "בלי רמז" (no word, no category) and the reveal/result screens do not print a hint. The imposter never speaks first: if the shuffle puts them first they swap with the second speaker (400 random games tested). With a clue nothing changed. The choice is kept on the game |
| **F-3** Imposter title | 32 px, weight 800 on every Imposter screen (the other games keep 26 px) |
| **F-4** expand icon | Already in `1.3-9f1f882a` (chevron on every game page) |
| **16** 21 שאלות | Already has the closed "איך משחקים" row (round 1 fix) |
| **C-2** "the prepared trip's data changed" | That was development: the trip "טיול חדש" (10–16 Dec) was deliberately reset on 18 Dec as the prepared QA trip (4th participant, 3 expenses, flights, tasks; old expenses and transfers removed). Nothing else touched it. It is documented in the checklist, section 0 |
| **7, 26d, 26c, stale card** | Unchanged since the round 1 response above (26d/26c/stale card fixed, to re-test on the phone; 7 not reproduced) |

## QA round 3 results (`QA_RESULTS_1_3_ROUND3_V1.md`) — development response (build `1.3-ffcae2cb`, qa only)

All Imposter checks (steps 1–10, 20–22) and the round 2 re-tests (26d, 26c, 16, 7 close-out) passed. Findings:

| # | Finding | Response |
|---|---|---|
| 1 | Long participant name overflows the row in Settings › משתתפים (Medium) | **Fixed.** The list grid had no width limit, so the unbreakable name widened the page. The name now wraps (up to several lines), the row stays inside the screen and the "השבתה" and trash buttons stay visible. Checked live at 360 px with the 53-character name: page width 360, buttons on screen |
| 2 | "הטיול הבא" card missing on Today of a trip moved to the future (U-1) | **Not a bug, by design.** The next-trip card is part of the **after-trip Today** (Part D) only. Today of a trip that has not started, or is in progress, never shows it, so "QA ציר זמן" (1–10 Apr 2027) correctly shows its normal Today. To test the card: open an **ended** trip (the prepared "טיול חדש" 10–16 Dec) with another trip in the future or in progress, then move that other trip's start date to the future and return to the prepared trip's Today |
| 3 | English text in the review note of imported documents (observation) | **Ignored by owner decision (20 Dec).** Not for 1.3; the Hebrew review notes question waits until after the trip |
| 4 | Suggestion: ניקוד on the word and the clue | **Built** (owner: OK, 20 Dec; commit `0ffbe94`). See "Owner decisions" and "Development close" below |

Not run by QA (unchanged): 11, 15, 28, long word case I-2, second phone.

### Owner decisions on round 3 findings (20 Dec)
- **Finding 3** (English text in the review note): ignored by decision, nothing changed.
- **Finding 4** (ניקוד): built. The word-list prompt now asks for ניקוד **only** on a word or hint that can be read two ways ("ספר", "שמן"…), plain everywhere else. The server compares plain letters (hint-gives-away check, recent list, duplicates), so ניקוד never lets a hint slip through; word and hint length caps went from 30 to 40 characters to leave room for the marks (server and client). **Not verifiable without a new word list**: existing lists stay as they are; the new wording appears only after the list is rebuilt (one smart action of the day, e.g. when the list runs out). QA: after a rebuild, check that ניקוד shows only on the few ambiguous words and the layout still fits.

## Development close (20 Dec) — answer to `DEVELOPMENT_CLOSE_1_3_V1.md`
- **Finding 4, does the rebuilt list receive the rule?** Yes on the delivery side: the qa deploy of `0ffbe942` (deploy `6b2828c18a6319c4cb52d807`) carries a **different `game-content` function digest** than the previous deploy (`014aa24efa…` vs `011f8482f0…`), so the new prompt, the 40-character caps and the plain-letter matching are live. Tests cover the matching and the length limit; the model's own choice cannot be tested without spending real model calls, and development did not run one.
- **Why QA saw no ניקוד:** the prompt asks for ניקוד only where a word can be read two ways. The list is made of concrete trip things ("מזוודה", "בגדים"), which are rarely ambiguous, so a list with no ניקוד at all is the expected result and not a sign that the rule is missing. To see it in action a list would need words like "ספר" or "שמן"; development does not force them. Treat finding 4 as **delivered, behaviour depends on the words**; reopen only if an ambiguous word appears without ניקוד in several rebuilt lists.
- **Documentation mismatch** (line 118, "Not built"): corrected above.
- **Expand icon**: already in the build since `9f1f882`; QA did not verify it in round 4. Left for the owner's eyes.
- Dropped by the owner: 28, 11, 15. Ignored by decision: finding 3.

## Promotion to Production (20 Dec 2026, on the owner's explicit "yes, promote it")
Deploy `6b2828c18a6319c4cb52d807` (qa build `1.3-0ffbe942`, the exact bytes QA tested) was published to Production at 20:37 UTC with `restoreSiteDeploy`; no rebuild. Check: https://familytripz.netlify.app reports `1.3-0ffbe942`, 12 of 12 files identical to the build. **Rollback:** restore deploy `6b2449f39864f6ea8f970ba3` (1.2). To do on the phones: Thailand trip opened on Wi-Fi until אודות shows all documents saved; PDF and photo in airplane mode; uninvited account refused; one Smart Import as Editor.
