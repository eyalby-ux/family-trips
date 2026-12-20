# Development handoff - Release 1.3 (QA round 1 + round 2 + owner reports)

Date: 19 Dec 2026. Builds tested: round 1 qa 1.3-5d0b8336; round 2 qa 1.3-012c5b5c.
QA did not change app code, did not push, did not promote, did not touch Production.
Source files: QA_RESULTS_1_3_ROUND1_V1.md, IMPOSTER_FIX_SUMMARY_FOR_DEV_V1.md.
Test data: QA trips only ("טיול חדש", "טיול דמו · תאילנד"). Never touch תאילנד 2027 or אתונה - יולי 2027.

## A. Bugs and fixes (severity from the owner)

| # | Finding | Severity | Status | Where to look |
|---|---|---|---|---|
| I-1 | Imposter: the action button on the words screen ("הסתרה והעברה ל<name>") and on the reveal screen ("אני <name>, הצגה") is cut off by the bottom nav bar on some phones. Confirmed by owner phone screenshots (19 Dec 08:27, Android, portrait). The page leaves no room above the bottom bar. | High | Open, FAIL | Imposter words and reveal screens: bottom padding and fit to viewport |
| I-2 | Imposter: long words or long names can push the action button out of view. Owner report (18 Dec). Not reproduced on the short word "סינטיה"/"ידית" tests; a long-word case is still needed. | High (with I-1) | Open | Same screens |
| 7 | Settle-up: after the last transfer, Today still showed ₪30 owed while the expenses list showed ₪0 and no entries (round 1). Not reproduced on round 2 (see C-1). Close-out still open. | High | Open for owner check | Today ("נשאר דבר אחד לסגור"), עלות הטיול, settlement logic |
| 26d | Imported document review note is squeezed into a narrow column on the phone, one word per line. Action buttons sit far left. | High | Open, not retested on round 2 | Documents → imported item → review note (phone) |
| 26c | Imported link text is not wrapped, runs past the left edge of its card, cut off by the screen (phone). | Medium | Open, not retested on round 2 | "שיוך המסמך למשתתפים" card (phone) |
| U-1 | After a trip's dates move to the future, the "הטיול הבא" card still says "מתקיים עכשיו" until a page reload. Probable client cache. | Medium | Open, not retested on round 2 | Today, "הטיול הבא" card, client cache |
| 19 | Top "מלונות" count showed 0 while four hotels existed. | Medium | Fixed on round 2 (shows 4) | Timeline / Today summary chips |
| 18 | Two destinations shown with an arrow ("ישראל ← יוון") instead of a Hebrew comma. | Low | Fixed on round 2 | Header and Today date line |
| 16 | Rules row: המתחזה rules row is closed by default (PASS). 21 שאלות has no "איך משחקים" row, and its ⓘ icon does not open the rules. | Low | Open for 21 שאלות | Games list / 21 שאלות page |
| 7e | Dashed "הטיול הבא" card is narrower and offset from the dark after-trip card above it. | Low | Looks aligned on round 2 (visual check) | Today layout |

## B. Requests and suggestions (feature / design)

| # | Request | Severity | Status | Reference |
|---|---|---|---|---|
| F-1 | Imposter optional clue: setup choice "עם רמז" (default) / "בלי רמז". With clue: as today. Without clue: the imposter sees no word and no category. | Medium | Not built | Mockup: https://claude.ai/artifact/KvEDsE1z866ha4nZDzfsii (Setup and Words-no-clue screens) |
| F-2 | Imposter rule (owner, 19 Dec): without a clue, the imposter cannot start the round. The round must start with a non-imposter player. Helper text on setup: "בלי רמז, המתחזה לא מתחיל את הסבב." | Part of F-1 | Not built | Same mockup |
| F-3 | Imposter page title "המתחזה" should be bigger and bold on the Imposter screens. | Owner to set | Open (round 2: same size and weight as other titles) | Imposter screens |
| F-4 | Expand icon: a small chevron next to "איך משחקים" in all games, turns when tapped, rules text shown below. Rules text in mockup is a placeholder. | Medium | Suggestion, not built | Mockup: https://claude.ai/artifact/5fY9iUAieZpu1qby7DPAJ7 |

## C. Round 2 results (build 1.3-012c5b5c)

- C-1 (item 7, settle-up): PARTIAL. Marked three transfers done (₪45 3→1, ₪125 4→1, ₪5 2→1). Today's להתחשבן went ₪175 → ₪130 → ₪5 → row gone. Expenses still showed ₪500 in 3 items after all transfers. The round 1 disappearing-expenses bug did NOT reproduce. Still open for "הכול סגור": 3 expenses without receipt (needs phone) and 2 open tasks.
- C-2: The prepared trip's data changed after round 1 (₪170 owed, 4 participants, more expenses, 4 hotels, 2 flights). Someone changed it on another device or by the developer. Not investigated. Please note before re-testing.
- C-3 (Imposter check, browser): closed "איך משחקים" row on המתחזה: PASS. Title: not bigger or bold (F-3 open). Words screen with a short word: all content and the button visible. Clue shown to the imposter; no option to turn it off (F-1 open).

## D. Tests left to run

- Phone: item 7 close-out. Attach receipts to the 3 unreceipted expenses, finish the 2 open tasks, check Today shows "הכול סגור" and expenses still listed.
- Phone: 26d (review note readable, buttons next to the text).
- Phone: 26c (link text wraps inside the card).
- Phone: Imposter words and reveal screens with a long word and a long name: button fully visible above the bottom bar (I-1, I-2).
- Browser: 21 שאלות "איך משחקים" row and ⓘ behavior (16).
- Browser or phone: upcoming card after a date change, without reload (U-1).
- Item 11: needs a separate account with no other open trip.
- Item 15: needs a 1.2 build URL from development, then compare the no-end-date trip.
- Item 28: scanned TIFF on phone, and a file large enough for the "too large" message.
- Cleanup: the failed document "https://www.example.com/" on "טיול חדש" still needs a manual delete.

## E. Passed on round 1 (no action)

Items 1–6, 8–10, 12–14, 17, 20–25, 27, 29, and 26a/26b (phone sign-in and PDF). Also the games list icons (item 24), the Settings row name (item 21), offline Today (25), the smart-import loaders (23, desktop check of Smart Import, Pantomime and Trivia), and the admin delete-account action (29).

## F. Test data and environment

- QA trip "טיול חדש" holds: participants "QA משתתף 1–3", expenses "QA הוצאה 1" and "QA הוצאה 2" (no longer listed, see item 7), task "QA משימה 1" (finished), hotels "QA מלון 1–4" on 10 Dec, destinations "ישראל" and "יוון", pantomime and trivia built, one failed document "https://www.example.com/".
- Build label check: Settings → אודות shows "1.3 · בנייה 1.3-012c5b5c" on round 2.
- Known design context: "התחלת טיול חדש" only clears the current trip. The "+" button opens item forms, not a trip form.
- The pane could not type into date fields; dates were set with a page script on QA.

## G. Please send to QA

Severity for any new item, and a reproduction for item 7 and I-1/I-2 once fixed. QA will re-test fixed items on the phone.
