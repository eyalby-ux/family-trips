# QA results — Release 1.3, round 1 (2026-12-17)

Build: qa `1.3-5d0b8336` (Settings → אודות confirmed). Production not touched. No app code changed, nothing pushed.
Checklist: `docs\versions\V7\1.3\QA_PHONE_CHECKLIST_1_3.md`.

## Browser checks (done so far)
- **21 Settings row name** (item 21): PASS. The row reads "מחיקת הטיול".
- **24 Games list icons** (item 24): PASS (visual). Eight games, eight different icons: 21 שאלות ⓘ, בינגו checklist, ניחוש camera, המתחזה eye, פנטומימה people, מזכיר לי note, סיפור בהמשכים square, טריוויה globe.
- **16 "איך משחקים" row** (item 16, "any game page: closed row, tap opens it"): FAIL.
  - המתחזה: the rules text shows OPEN straight away, no closed row (screenshot). Same finding as 10.5 ניחוש הרגעים in round 1.
  - 21 שאלות: no "איך משחקים" row. Its info icon (ⓘ) on the game card does not open rules.
  - Severity: PO to set (the 1.3 fix was meant to close the row).

## Not run yet
- 1–12 (Today after the trip, needs a past-dated QA trip), 13–15 (regression), 17 (reveal card size, needs a game to the reveal), 18–20, 22–23, 25 (offline), 26–29.

## Section 1 — Today after the trip (QA trip "טיול חדש", dates 10–14 Dec 2026, set via page script because the pane cannot type into date fields)
- 1 (ended 3+ days ago): PASS. "הטיול הסתיים לפני 3 ימים", "ברוכים השבים מטיול חדש", dates · 5 ימים · 0 משתתפים.
- 7 (nothing open): PASS. One line "הכול סגור", no list.
- 8 (no expenses): PASS. No הוצאות tile, no להתחשבן / בלי קבלה rows.
- 9 (no Bingo boards / stories): PASS. No Bingo or stories links.
- 2, 3, 4, 5, 6 (yesterday text, open balances, settle list, expenses without receipt, open tasks): not run yet. Need expenses and tasks on the trip (browser).
- 10, 11 (upcoming / in-progress card): partial. With "QA מחיקת נתונים · בדיקה" in progress, the card reads "הטיול הבא · מתקיים עכשיו" with "מעבר לטיול". Expected "בעוד N ימים" for an upcoming trip; the in-progress label is shown here. Needs an upcoming trip to test 10 fully.
- 2 (end date yesterday, 16 Dec): PASS. "הטיול הסתיים אתמול", dates 10–16 Dec · 7 ימים · 0 משתתפים.
- Setup (18 Dec): added participant "QA משתתף 1" and expense "QA הוצאה 1" (100 ₪, no receipt, paid by the QA participant) on "טיול חדש". Trip is still 10–16 Dec 2026.
- 3 (expense without receipt on the ended trip): PASS (observed). "נשאר דבר אחד לסגור · הוצאות בלי קבלה 1".
- 4 (look-back total): PASS (observed). "מבט לאחור · ₪100 הוצאות".
- 5, 6 (settle-up balance and open tasks): not yet logged. Need a second participant with a balance and one open task; checking the exact expected text against the checklist before logging.
- 10, 11 (card label, upcoming vs in progress): still open. The "הטיול הבא" card still reads "מתקיים עכשיו" for the other QA trip.
- Note: the browser pane closed between sessions; reopened with navigate to the QA URL.

## Section 1 — update (18 Dec, after setup of 2 participants, 2 expenses, 1 task on "טיול חדש")
- Correction to the earlier item 3 entry: the first check showed only one row, so it did not meet the expected "three rows". Re-checked with an open balance and an open task: PASS. Today reads "נשארו 3 דברים לסגור" with three rows: "להתחשבן ₪30 (QA משתתף 2 ← QA משתתף 1)", "הוצאות בלי קבלה 2", "משימות פתוחות 1".
- 4 (להתחשבן): PASS. Opens the expense breakdown grouped by participant ("משתתף" view): two people-lines, total chip ₪160.
- 5 (הוצאות בלי קבלה): PASS. Opens the unfiltered expense list (known behaviour).
- 6 (משימות פתוחות): PASS. Opens the Tasks screen ("משימות", QA משימה 1).
- 12 (edit the ended trip, add a task): PASS. Adding a task and expenses on the ended trip worked; counts updated on Today.
- 7 (close everything → "הכול סגור"): not run. It needs receipts attached and transfers marked done; the browser pane cannot attach files. Run on phone or after receipts are added by the owner.
- 10, 11 (upcoming card "בעוד N ימים"): not run yet. Plan: create a QA trip with future dates (never תאילנד 2027) and check the card.
- Note for the record: this session also set the trip dates with a page script because typing into date fields did not reach the inputs in the pane.

## Section 1 — items 10, 11 (18 Dec, continued)
- Set-up: the QA trip "טיול חדש" was moved to 1–5 Mar 2027 (status "מתוכנן", upcoming). This was chosen by the owner. Creating a new trip was not possible from the pane: the "התחלת טיול חדש" row only clears the current trip, and the "+" button opens the item form, not a trip form.
- Trip list was viewed only to pick trips; תאילנד 2027 and אתונה - יולי 2027 were not opened or changed.
- 11 (other trip in progress): partly observed. The in-progress trip "QA ציר זמן · 45 ימים" (10 Dec 2026 – 23 Feb 2027) shows no "הטיול הבא" card on its own Today.
- 10 (bottom card "הטיול הבא · בעוד N ימים", tap switches trip): NOT CONFIRMED. The card showed earlier on an ended trip (as "הטיול הבא · מתקיים עכשיו", QA ציר זמן). It has not been seen with an upcoming trip yet. Next: view an ended QA trip while "טיול חדש" is upcoming, and check the card for "בעוד N ימים".
- Open question for the owner: is the card meant to show only from an ended trip? The checklist does not say. Logged as a question, not a verdict.

## Items 10 and 11 — follow-up (18 Dec)
- Set-up: "QA ציר זמן · 45 ימים" moved to 1–10 Apr 2027 (status "מתוכנן"), so no trip was in progress. QA Test Trip (ended 47 days ago) used as the viewer.
- 10 (card "הטיול הבא · בעוד N ימים", name, "מעבר לטיול"): PARTIAL PASS. The format is right after a page reload: "הטיול הבא · בעוד 20 ימים · תאילנד 2027 · מעבר לטיול". The tap was NOT run: the card points to the real trip תאילנד 2027, and the PO said not to touch it. The tap check needs the phone, or a decision from the PO on whether a QA-only upcoming trip can be used.
- Finding (client cache): before the reload, the same screen still showed "הטיול הבא · מתקיים עכשיו · QA ציר זמן" after QA ציר זמן had become upcoming. It was correct after reload. Possible stale state in the app after a trip date change; needs a dev check.
- 11 (other trip in progress → "מתקיים עכשיו"): PASS for the in-progress case (seen before the trip was moved). "No other open trip → no card" not run yet.
- Open question for the owner: the card picks the nearest upcoming trip, which is the real trip. Is that intended on QA devices?
- 10 (tap the upcoming card): PASS. Tapping "הטיול הבא · בעוד 20 ימים · תאילנד 2027" switched the open trip to תאילנד 2027 (Today shows "תאילנד · 7 בנוב׳ 2027 — 26 בנוב׳ 2027", status "מתוכנן"). Owner allowed viewing this trip. Nothing was changed on it.

## Section 2 — regression (18 Dec)
- 15 (trip with no end date, "QA ללא יעד", no dates set): OBSERVED, no error. Header shows the name and "Hotel + Flight Smart Import · 1.3" with no dates or status chip. Today shows the normal layout ("אין תכניות להיום", games, quick access), no after-trip or upcoming card. Timeline opens (December 2026, empty calendar). Not marked PASS: needs the 1.2 baseline to confirm it is "exactly as in 1.2".
- 13 (in-progress trip "טיול חדש", 15 Dec 2026 – 5 Jan 2027; Today, Timeline): PASS (owner, manual check).
- 14 (upcoming trip "QA ציר זמן", 1–10 Apr 2027; Today, Timeline): PASS (owner, manual check).
- 17 (המתחזה reveal card): PASS (owner, manual check).

## Section 4 — item 18 (18 Dec, browser by the QA agent)
- 18 (several destination countries → Today/Settings shows "ארץ, ארץ" with a Hebrew comma): FAIL.
  - Trip: "טיול חדש" (QA, 10–16 Dec 2026, ended). Destinations added: "ישראל", "יוון".
  - Observed on Today and in the trip header: "ישראל ← יוון · 10 בדצמ׳ 2026 — 16 בדצמ׳ 2026". The separator is an arrow (←), not a Hebrew comma.
  - Severity to be set by the PO. The checklist expects the comma.
- Note: adding the second destination failed once because the input moved after the first was added; the second add was done on retry.
- 20 (Documents tab with many filters): NOT RUN. The Documents tab on "טיול חדש" has no filter chips (only "+ מסמך" and the archive). Needs a trip with many documents.
- 22 (participant with no expenses): PASS. Added "QA משתתף 3" to "טיול חדש" (no expenses). The participant view shows "אין הוצאות עדיין. כדי להוסיף: כפתור ההוספה (+) בתחתית המסך…" and "עדיין לא סומנו העברות. כשמעבירים כסף…".

## Section 4 — item 19 (18 Dec, browser by the QA agent)
- Change to QA trip "טיול חדש": 4 hotels added on 10 Dec 2026 ("QA מלון 1" to "QA מלון 4").
- 19 (Timeline overview: readable text, "+N" in the week grid, easy-to-tap stay chips): PARTIAL.
  - Day 10 shows two hotel icons and "+2", so the "+N" format appears in the grid. Expected example in the checklist was "+3"; the count depends on the day's items.
  - A "לינה" chip appears in the day strip under the grid and can be tapped (not yet tapped).
  - Observation: the top "מלונות" chip reads 0 while four hotels are on 10 Dec. The "חופשיים" chip changed from 7 to 6. Needs a check by the developer or PO.
  - Text size (13 px) not measured; looks readable on the desktop view. Not confirmed on the phone.

## Section 4 — item 23 (18 Dec, browser by the QA agent)
- 23 (Smart Import loader, no grey "המשך" while waiting, text "אפשר להמתין כאן."): PARTIAL PASS.
  - Imported link "https://www.example.com/" on "טיול חדש" (Documents → "+ מסמך" → "קישור").
  - While waiting: loader "מנתח…", text "הניתוח יכול לקחת מספר שניות. אפשר להמתין כאן." and no grey "המשך" button. PASS.
  - Result: the document shows "נכשל" with "לא מקושר לפריט" (expected for a non-travel page).
  - Trivia and Pantomime loaders: NOT checked yet.
  - Leftover: one failed document "https://www.example.com/" is in "טיול חדש" → מסמכים. Not deleted: the native delete confirm blocks in the pane. Can be deleted by the owner or by the QA agent later.

## Section 4 — item 20 (18 Dec, update)
- 20 (Documents tab with many filters: chip row fades at the edge, swipe moves it): PARTIAL.
  - The row now shows seven chips on "טיול חדש": הכול 1, ממתין לאישור 0, מצוף 0, לא משויך 1, כרטיסים 0, קישורים 1, נכשל 1. On the desktop width they all fit, so no fade is visible.
  - The fade and swipe need a phone-width screen. Phone step still open.

## Section 4 — item 23 update (18 Dec)
- 23 (loader text "אפשר להמתין כאן." with no grey "המשך"): PASS. Checked on the desktop browser in three places: Smart Import (link, "מנתח…"), Pantomime ("בונים פנטומימה…", "זה יכול לקחת כמה שניות. אפשר להמתין כאן."), and Trivia ("בונים טריוויה…", same wording). No grey "המשך" button while waiting in any of them.
- Side effect: Pantomime and Trivia builds were started on "טיול חדש" (QA), so the trip now has a built pantomime and a built trivia.

## Section 4 — item 19 update (18 Dec)
- 19 (stay chip "לינה" on desktop): observation, not a verdict. Tapping the "לינה" chip on the Timeline (trip "טיול חדש", week 10–16 Dec) did not change the screen (no filter, no navigation, no visible response). The chip may be a legend only; PO to confirm the intended behaviour.
- 19 still open: top "מלונות" chip shows 0 while four hotels exist on 10 Dec (already logged as an observation). Phone check of 13 px text and "+3" still pending.

## Item 11 — not run (18 Dec)
- 11 ("no other open trip → no card"): NOT RUN. Making every other trip non-open would require changing תאילנד 2027 or אתונה - יולי 2027, which are off-limits. Can be run only if the owner agrees to a temporary state change, or on a device/account without those trips.

## Browser-doable items: status
- Done in browser: 10, 11 (not run), 12, 16 (FAIL), 17, 18 (FAIL), 19 (partial), 20 (partial), 21, 22, 23, 24.
- Remaining are phone items 25–29, plus 7 (receipts/transfers), 15 (1.2 baseline), and 20 (phone width fade/swipe).

## Item 25 (phone, 18 Dec)
- 25 (airplane-mode offline Today on past QA trip): PASS.

## Item 26 (phone, 18 Dec)
- 26a (Google sign-in on phone): PASS.
- 26b (open PDF on phone): PASS.
- 26c (Smart Import from a link, phone): FAIL (layout). The import completes and the document is created (the "שיוך המסמך למשתתפים" card with the five participants appears, and "כל המידע והראיות שנקלטו (5)" is shown). But the imported link text "https://share.google/kwj2Nr4GDRTWaoAwB" is not wrapped: it runs past the left edge of its card and is cut off by the screen edge. Phone (Android, portrait, approx. 1080 px wide). Severity for PO. Possibly the same long-token overflow family as item 17 (long word wraps, never cut); PO to decide.
- 26d (Smart Import from a document, phone): FAIL (layout). The document imports, but the review note ("דורש בדיק ה — Start date: 30/12 (The poster clearly shows "30/12", but no year is visible)…") is squeezed into a very narrow column on the right, one word per line, so it is not readable. The action buttons "אישור כנכון" and "לא נכון — לתקן" sit on the far left, far from the text. Phone (Android, portrait). Severity for PO. Likely the same layout family as 26c (narrow column next to an unbroken/long layout area).

## Item 27 (phone, 18 Dec)
- 27 (Smart Import from a normal hotel/booking link): PASS.

## Item 28 (phone, 18 Dec)
- 28 (scanned TIFF import): NOT RUN (skipped by owner: no TIFF file available on the phone).

## Item 29 (phone, 18 Dec)
- 29 (Admin delete-account action unchanged): PASS.

## Item 20 (phone, 18 Dec)
- 20 (Documents chip row fades at edge, swipe moves): PASS.

## Item 19 (phone, 18 Dec)
- 19 (Timeline text readable, "+N" in week grid, stay chips tappable): PASS.

## Item 7 (phone, 18 Dec)
- 7a (attach receipt to "QA הוצאה 1", Today count goes down): PASS.
- 7b (receipt on "QA הוצאה 2", "הוצאות בלי קבלה" goes to 0): PASS.
- 7c (finish open task "QA משימה 1"): done. Today now reads "נשאר דבר אחד לסגור" with only the "להתחשבן" row (₪30, QA משתתף 1 ← QA משתתף 2). The "משימות פתוחות" row is gone.
- 7 still open: the transfer in "להתחשבן" is not yet marked done, so "הכול סגור" has not appeared yet. Result pending the transfer step.
- 7d observation (phone, 18 Dec 14:57): after marking the transfer done, the expenses screen for "טיול חדש" shows סה"כ ₪0 and "עוד לא נרשמו עלויות" (both QA expenses no longer listed), while Today still shows "להתחשבן ₪30" as the last open item. Possibly the same client-cache issue as before (reload needed); not yet a verdict. Re-check after a full app reload.
- 7e layout observation (phone, Today): the dashed "הטיול הבא · מתקיים עכשיו" card is narrower and not the same width/size as the dark after-trip card above it. Cosmetic; PO to decide severity.
- 7 (close everything, "הכול סגור"): FAIL (data view mismatch, severity for PO). Checked after a full reload on the phone and in the browser (qa URL, 18 Dec ~15:00). Today still shows "נשאר דבר אחד לסגור" with "להתחשבן ₪30 (QA משתתף 1 ← QA משתתף 2 · ₪30)". But the trip's expenses screen (מרכז הטיול → עלות הטיול) shows סה"כ ₪0 and "עוד לא נרשמו עלויות", and the tile shows ₪0. Both QA expenses ("QA הוצאה 1" ₪100 with receipt, "QA הוצאה 2" ₪60 with receipt) are no longer listed. So the settlement still counts money that the expense list does not show. Not yet known whether marking the transfer done removed the expenses, or whether the list has a bug. Owner to check. Not touching the trip further until the owner decides.
- 7e (card size, phone + browser): the dashed "הטיול הבא · מתקיים עכשיו · טיול חדש" card is narrower and offset from the dark after-trip card above it. Cosmetic observation.

## Remaining items run on 18 Dec (browser, 15:05)
- 15 (no-end-date trip, "exactly as in 1.2"): NOT RUN. The qa URL now serves only build 1.3; there is no 1.2 build to compare against in this session. Needs a 1.2 qa build (or the owner's 1.2 baseline screenshot) to run.
- 11 (no other open trip → no card): NOT RUN. Would need every other trip non-open, including the real trips (תאילנד 2027, אתונה - יולי 2027), which are off-limits.
- Cleanup (failed document "https://www.example.com/" on "טיול חדש"): delete attempted (מסמך → ⋯ → מחק). The native confirm dialog blocked it, as before. Not retried. Document still present (status נכשל, לא מקושר לפריט). Owner or manual delete needed.

## Item 7 — PO direction (18 Dec 15:06)
- Owner choice: log item 7 as a high-severity data bug and send it to the development agent (settlement counts ₪30 while the expenses list is empty). No further testing on this trip for now.
- PO severity: 26d (review note unreadable on phone) = High.
- PO severity: 26c (link text runs past card edge on phone) = Medium.
- PO severity: 18 (arrow instead of Hebrew comma for two destinations) = Low.
- PO severity: 16 (המתחזה rules open by default; 21 שאלות has no "איך משחקים" row) = Low.
- PO severity: 19 (top "מלונות" count shows 0 while four hotels exist) = Medium.
- PO severity: upcoming card label stale after date change until reload = Medium.
- PO severity: 7e (upcoming card narrower/offset than after-trip card) = Low.

## QA suggestion (18 Dec, 15:09) — games: expand icon next to instructions
- Owner request: in all games, next to the instructions ("איך משחקים"), add a small icon showing the row can be expanded for more details.
- Mockup: Design artifact "Games: expand icon next to instructions" (https://claude.ai/artifact/5fY9iUAieZpu1qby7DPAJ7). A chevron that turns when tapped, with the rules text shown below. Rules text in the mockup is a placeholder.
- QA does not change app code; for the development agent. Severity and disposition: owner to set.
- PO severity: games expand-icon suggestion = Medium.

---

# Handoff for the development agent (18 Dec 2026, build 1.3-5d0b8336)

QA stops here. Nothing in the app was changed and nothing was pushed or promoted. The items below are what is left for development to close or to test on its side.

## A. Open bugs and findings (severity set by the owner)

| # | Finding | Severity | Where to look |
|---|---|---|---|
| 7 | After marking the last transfer done in "להתחשבן", Today still counts ₪30 as owed, but the expenses list for the trip shows ₪0 and no entries. Both QA expenses ("QA הוצאה 1", "QA הוצאה 2", both with receipts) disappeared from the list. Reproduced after a full reload, on phone and browser. Check whether marking a transfer done hides or removes expenses, or whether the list filters them out. | High | Today ("נשאר דבר אחד לסגור"), עלות הטיול, settlement logic |
| 26d | Review note on an imported document is squeezed into a narrow column (one word per line) on phone, so it can't be read. Action buttons sit far away on the left. | High | Documents → imported item → review note (phone) |
| 26c | Imported link text ("https://share.google/…") is not wrapped and runs past the left edge of its card, cut off by the screen (phone). | Medium | "שיוך המסמך למשתתפים" card (phone) |
| 19 | Top "מלונות" summary chip shows 0 while four hotels exist on 10 Dec. | Medium | Timeline summary chips |
| cache | After a trip's dates change to the future, the upcoming card still says "מתקיים עכשיו" until a full page reload. | Medium | Today, "הטיול הבא" card, client cache |
| 18 | Two destinations are shown as an arrow ("ישראל ← יוון") instead of a Hebrew comma ("ארץ, ארץ") on Today and the header. | Low | Header and Today date line |
| 16 | המתחזה rules row is open by default (no closed row). 21 שאלות has no "איך משחקים" row, and its ⓘ icon does not open the rules. | Low | Games list / game pages |
| 7e | Dashed "הטיול הבא" card is narrower and offset from the dark after-trip card above it (phone and browser). | Low | Today layout |
| suggestion | Add a small expand icon (chevron) next to "איך משחקים" in all games, so users see the row can be expanded. Mockup: https://claude.ai/artifact/5fY9iUAieZpu1qby7DPAJ7 (placeholder rules text). | Medium | All game pages |

## B. Tests left to run (development side)

- **7 (close everything, "הכול סגור")**: after the fix for finding 7, re-run on "טיול חדש": mark the ₪30 transfer done, check that Today shows one line "הכול סגור" with no list, and that the expenses are still listed.
- **11 (no other open trip → no card)**: not run. It needs every other trip to be non-open. The real trips (תאילנד 2027, אתונה - יולי 2027) must not be changed. Run on a separate account or device with no other open trip.
- **15 (no-end-date trip "exactly as in 1.2")**: not run. QA has no 1.2 build to compare against (the qa URL serves 1.3 only). Compare with 1.2 on a 1.2 build.
- **20 (phone width, Documents chip row)**: already PASS on phone; no action.
- **28 (scanned TIFF import, huge file message)**: not run (no TIFF on the phone). Run with a TIFF file, and with a file large enough to trigger the "too large" message.

## C. Test data and environment notes

- QA only: "טיול חדש" (10–16 Dec 2026) holds: participants "QA משתתף 1–3", expenses "QA הוצאה 1" and "QA הוצאה 2" (the latter two are no longer listed, see finding 7), task "QA משימה 1" (now finished), four hotels "QA מלון 1–4" on 10 Dec, destinations "ישראל" and "יוון", and one leftover failed document "https://www.example.com/".
- Leftover cleanup: the failed document still exists. The delete attempt in the browser pane was blocked by the native confirm dialog, so it was not deleted. Please delete it by hand or on the dev side.
- Never touch תאילנד 2027 or אתונה - יולי 2027. The trip "טיול חדש" on a QA account is the only trip used for tests.
- Build label to check: Settings → אודות shows "1.3-5d0b8336".
- Known design context: the "התחלת טיול חדש" button only clears the current trip; the creation form was not reachable from the pane. The "+" button opens item forms, not a trip form.

## D. What QA verified (summary)

PASS: items 1–6, 8–10, 12–14, 17, 19 (phone), 20 (phone), 21–25, 27, 29, and 26a/26b (phone sign-in, PDF). Round 1 detail is in the sections above.

Please send the severity of any new items you add, and any reproduction you need, to QA. QA will re-test the fixed items.

---

# Round 2 test list and results (18 Dec evening, build 1.3-012c5b5c, browser pane)

## Build check
- Settings → אודות: "1.3 · בנייה 1.3-012c5b5c". PASS (matches the build in the round 2 note).

## Prepared trip state (changed since 18 Dec 15:00)
- "טיול חדש" (10–16 Dec 2026, 4 participants) is NOT in the state QA left it in. On arrival Today showed: להתחשבן ₪170, הוצאות בלי קבלה 3, משימות פתוחות 2; expenses ₪500 in 3 items (אוכל, תחבורה, מלון), 4 hotels, 2 flights. Someone changed the trip (developer or another device) after round 1. Noted, not investigated.
- The second "טיול חדש" (15 Dec 2026 – 5 Jan 2027, in progress) is a different trip. Do not use it for item 7.

## Round 1 findings — status on this build
- 18 (destination separator): PASS on this build. Header and Today show "ישראל, יוון" with a Hebrew comma.
- 19 (hotel count): PASS on this build. Today's "מבט לאחור" shows 4 מלונות with four hotels present (was 0 in round 1). Timeline chip not re-checked.
- 7e (upcoming card width): appears aligned on this build (same width as the other rows). Visual check only.
- 7 (settle and close everything): PARTIAL, bug NOT reproduced on 1.3-012c5b5c.
  - Steps run: marked three transfers done in סימון העברה (₪45 3→1, ₪125 4→1, ₪5 2→1). Each one saved, and Today's להתחשבן amount went down by the same amount (₪175 → ₪130 → ₪5 → row gone).
  - After the last transfer, the expenses screen (עלות הטיול, תחום) still shows ₪500 in 3 items. The round 1 bug (expenses disappearing) did NOT reproduce.
  - Still open for "הכול סגור": 3 expenses without receipt (needs a receipt photo, not doable in the pane) and 2 open tasks (not yet finished). Needs the phone for receipts.
- 26d (review note on phone): FIXED-BY-GUESS per the round 2 note. Not tested in this session; phone screenshot needed.
- 26c (link text overflow on phone): not tested in this session; phone check needed.
- 16 (המתחזה rules row, 21 שאלות row): not tested in this session.
- Upcoming-card stale label (cache): not tested in this session (needs a date change and reload).

## Round 2 test list — what is left
1. Phone: finish item 7 — attach receipts to the 3 unreceipted expenses, finish the 2 open tasks, then check Today shows "הכול סגור" and the expenses still listed.
2. Phone: 26d — open an imported document's review note; expected: readable column, buttons next to the text.
3. Phone: 26c — paste a link through Smart Import; expected: link text wraps inside the card.
4. Browser: 16 — open המתחזה and 21 שאלות; expected: a closed "איך משחקים" row on each, and the ⓘ icon opens the rules.
5. Browser: cache — change a trip's dates to the future, then check the upcoming card without a reload.
6. Item 11 — separate account, no other open trip (not run).
7. Item 15 — 1.2 build URL from the developer, then compare (not run).
8. Item 28 — scanned TIFF on phone (not run).
9. Cleanup — the failed example.com document still needs a manual delete.

## Owner report (18 Dec 20:07) — המתחזה (Imposter) layout and title
- A. Imposter words screen: the words must fit the screen. On some phones the action buttons are missing (not visible without scrolling or cut off). Owner-reported; NOT verified by QA in this session (browser not reachable). Needs a phone screenshot from the owner or a QA re-check on build 1.3-012c5b5c.
- B. Imposter page title "המתחזה" should be bigger and bold. Owner request/finding; NOT verified. Severity: owner to set.
- Severity for A: owner to set (see question in chat).
- PO severity: A (Imposter words screen, buttons missing on some phones) = High.

## Owner suggestion (19 Dec 08:24) — המתחזה (Imposter): optional clue
- Owner request: a setting to play Imposter with or without a clue for the imposter. Feature request, not a test result. For the development agent. Severity: owner to set.
- PO severity: Imposter optional-clue suggestion = Medium.

## Imposter check (19 Dec, browser, build 1.3-012c5b5c, "טיול חדש")
- Closed "איך משחקים" row on the המתחזה page: present, closed by default (chevron). PASS (item 16 for this game).
- Title "המתחזה": same size and weight as other page titles; NOT bigger or bold. Owner request still open.
- Words screen (imposter view, "אתם המתחזה · הרמז צבעים", button "הסתרה והעברה ל QA"): all content and the button visible at the test width (782×906) with a short word. PASS for this case.
- Owner's report (buttons missing for a long word on some phones): NOT reproduced yet. Needs a long word, or a phone screenshot from the owner.
- Optional clue for the imposter (owner suggestion, Medium): the clue ("הרמז") is shown to the imposter on this build. The option to turn it off does not exist yet.

## Imposter phone screenshots (19 Dec 08:27, owner phone, Android, portrait)
- Imposter words screen ("אתם המתחזה · הרמז", word "ידית"): the action button "הסתרה והעברה ל…" is cut off by the bottom navigation bar; only its top edge shows. FAIL (confirmed on phone). Owner severity: High.
- Reveal screen ("כל אחד מסתכל לבד", word "סינטיה"): the button "אני סינטיה, הצגה" is cut off by the bottom navigation bar; only its top edge shows. FAIL (confirmed on phone). Same root cause expected.
- Title "המתחזה" on these screens: medium weight, not bigger or bold than other titles. Owner request still open.
- Note: on this phone the page does not leave room above the bottom bar for the button, so the button is hard or impossible to tap without scrolling. Developer to check the bottom padding of the Imposter screens.
