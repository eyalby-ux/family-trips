# Release 1.3 — summary for QA, round 2

**Build to test:** `1.3-012c5b5c` on **qa** (Settings › אודות shows it). If the app shows an older build: open qa online once, close it, reopen.
**Not promoted.** Production runs 1.2. Deadline for promotion: 31 December 2026.
**Prepared trip:** the QA trip **"טיול חדש" (10–16 Dec 2026)**, reset for you — contents and how to reach every state are in `QA_PHONE_CHECKLIST_1_3.md`, section 0. The other "טיול חדש" (15 Dec–5 Jan, in progress) is the "next trip", leave it as is. Never touch תאילנד 2027 or אתונה - יולי 2027.

## 1. What development did with your round 1 findings

| # | Your finding | Status | What to check |
|---|---|---|---|
| 7 (High) | Expenses gone after marking the last transfer | **Not fixed, not reproduced.** Development checked the data: the old QA expenses no longer existed in the database at all. In one session, adding an expense and marking a transfer done kept the expense (also after a reload). Likely the expenses were deleted, or a second device wrote from an older copy of the trip | **We need your exact steps:** which device did what between creating the expenses and marking the transfer. Then re-test on the prepared trip (see 3 below) |
| 26d (High) | Review note squeezed into one word per line | **Fixed by best guess** (no screenshot): the warning row on the review screen now wraps and its action drops below | Re-test on the phone. If it is still squeezed, send a screenshot of that screen |
| 26c | Link text runs off the card | Fixed | "שיוך המסמך למשתתפים" card with a long link, phone |
| 19 | Hotels chip shows 0 | Fixed (counts hotels with a date and no check-out) | Timeline summary chips on the prepared trip: should say 4 |
| cache | Next-trip card keeps "מתקיים עכשיו" after dates move to the future | Fixed | Change the other "טיול חדש" start date to a future date, go to Today of the prepared trip: no reload needed, card says "בעוד N ימים". Set it back afterwards |
| 18 | Arrow between destinations | Fixed: comma ("ישראל, יוון") in the header and Today | Header of the prepared trip |
| 16 | Imposter rules row open; 21 שאלות has no row | Fixed: both have the closed "איך משחקים" row. The ⓘ on 21 שאלות was the game's icon, now a wand | Games list and both game pages |
| 7e | Next-trip card narrower than the card above | Fixed | Today of the prepared trip |
| suggestion | Chevron on "איך משחקים" | Done on all game pages | Any game page: chevron turns when the row opens. (The mockup link could not be opened by development; tell us if the look is wrong) |

## 2. Also changed since your round 1 (new, please check)
- **Imposter:** the numbered steps ("מעבירים את הטלפון…") are now **inside** the one closed "איך משחקים" row; the second "איך משחקים" section below is gone.
- **Security, no visible change** (items 4, 5, 9 and 6a/6b of the code review): internal-address check on "import from link", a TIFF size cap, admin-delete input check, the app cannot be framed by another site, and a report-only content policy. Check that **sign-in, opening a PDF, and one Smart Import (link and document) still work** on the phone.
- The QA phone checklist (`QA_PHONE_CHECKLIST_1_3.md`) has the full step list, including airplane mode.

## 3. Tests left for you (from your handoff)
- **7 re-test:** on the prepared trip mark the three suggested transfers done and check the expenses stay listed; with receipts added to the 3 expenses and both open tasks finished, Today must say one line "הכול סגור".
- **11** (no other open trip → no next-trip card): needs an account with no other open trip.
- **15** (trip with no end date looks exactly as in 1.2): needs a 1.2 build to compare; development can provide the 1.2 URL on request.
- **28** (scanned TIFF import; a huge file gives "too large"): needs a TIFF on the phone.

## 4. Known and left as is
- **"הוצאות בלי קבלה" opens the whole Expenses list**, not a filtered one (the list has no receipt filter).
- The stay chips on the timeline keep their small label text; only their tap area grew.
- The failed document "https://www.example.com/" in an old QA trip still needs a manual delete (the browser pane cannot confirm the delete dialog).
- Not part of 1.3 (after the trip): enforcing the content policy, prompt-injection hardening, Storage size/type limits.

## 5. How to report
Send each new item with a severity (High / Medium / Low), the device, the build label, and a screenshot with the top bar cropped (no names or addresses). Development re-tests fixes on qa before the next round.
