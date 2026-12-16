# QA results — Beta 0.9.9 "הצעות ציוד", round 1

Build 0.9.9-4c253992 on https://qa--familytripz.netlify.app (phone-size browser pane, 2026-12-15).
Checks follow QA_BRIEF_0_9_9.md.

## Set-up changes made on QA trips (allowed by PO)
- QA Test Trip: role of עפרי set to "בת 4" (needed for the "one" scope).
- QA Test Trip: approved "מכנסיים ארוכים לערב" (each, 5 people) and "טיולון קל לעפרי" (one, עפרי). Rejected "חולצות קצרות (7)". Edited "מכנסיים ארוכים (3)" → "מכנסיים ארוכים לערב".
- New QA trip "QA ללא יעד" (no destination, no dates). Added manual packing item "פריט בדיקה ידנית".
- AI calls used on QA Test Trip today: 2 (two generations, 12 cards each).

## Results
| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Entry / gate | PASS | QA Test Trip: card "הצעות ציוד מבוססות AI" under "קטגוריה", enabled. QA ללא יעד: text "הוסיפו יעד לטיול כדי לקבל הצעות.", tapping does nothing. Offline gate not run (phone) |
| 2 | Marker | PASS | QA Test Trip: thin sparkle before דרכונים, ביטוח נסיעות, תיק מסמכים לנסיעות (approved and seeded items). Note: this trip's third seeded item is "תיק מסמכים לנסיעות", not "כרטיסי אשראי" as the brief says; QA ללא יעד seeds: דרכונים, ביטוח נסיעות, כרטיסי אשראי |
| 3 | Generate | PASS | One tap → loading steps → 12 cards with text, category tag and reason; daily-call line shown |
| 4 | Scopes | PASS (live 2026-12-16: dropdown set to משותף, approved, item in shared view under ילדים) | shared: no control. each: all ticked, "הוספה ל-5 משתתפים". one: "ילדים" cards with the "משתתף:" dropdown (child role "בת 4"); the dropdown shows משותף (PO phone 2026-12-16 11:33, two cards). Correction: earlier I wrote that the dropdown preselected עפרי; the screens show משותף as the value, so the default is not עפרי |
| 5 | Approve | PASS | each: "מכנסיים ארוכים לערב" → separate item for אייל and for פאולה, each in their own view. one: "טיולון קל לעפרי" → only in עפרי's view (not in shared view). Unticked person not re-tested this round (dev verified live) |
| 6 | Category | PASS | existing "לבוש" took the item (no duplicate category); new "ילדים" created for the child item |
| 7 | Edit | PASS (count checked 2026-12-16: 12 → 11 while editing, back to 12 after שמירה) | pencil → "בעריכה", name changed, "שמירה" returned the card, still unapproved (button "הוספה ל-5 משתתפים" stays). Not checked: whether the card is excluded from the "אישור הכול (N)" count while editing |
| 8 | Reject | PASS | X removed "חולצות קצרות (7)" with no question; count 12 → 11. Rejected item did not return in the next generation (single check; PO may want a second run) |
| 9 | אישור הכול (N) | PASS (2026-12-16: tapped on 12 cards → "עברתם על כל ההצעות."; items landed: each → one copy per person, one → עפרי only, shared → shared view) | live count: 12 → 11 (reject) → 10 (approve each) → 11 (new batch). "אישור הכול" tap not tested |
| 10 | Leave | PASS | Back with 10 cards left → "ההצעות שלא נבדקו לא נשמרו." |
| 11 | Nothing new / failure | PASS (PO, 2026-12-16 11:16: "pass", logged without details) | PO phone |
| 12 | Sync | PASS (partial) | PO phone (2026-12-16 11:18): rejected "socks" (גרביים) on QA Test Trip, logged as pass. Browser (second device, QA Test Trip, regenerated 2026-12-16): no גרביים card in the new batch of 12. One regenerate only; the batch is random, so a second run would make this stronger |
| 13 | Regression | PASS (partial; 2026-12-16 edit of an "each" item: renamed אייל's "תיק רחצה אישי" to "תיק רחצה בדיקה", פאולה's copy unchanged. Delete not run) | manual add of "פריט בדיקה ידנית" under מסמכים וכסף (0/3 → 0/4). Manual edit/delete of an "each" item and games not re-run this round |

## Notes for the development agent
- Packing card gate text and disabled behaviour look right.
- The brief's seeded marker list (כרטיסי אשראי) differs from QA Test Trip's seeded items; checked on QA ללא יעד instead.

## Left for the PO on the phone (one at a time)
1. (done) Check 11 logged as PASS by the PO.
2. (done) Check 12 logged as PASS (partial).
3. (done) Offline gate on QA ללא יעד logged as PASS: airplane mode on, offline strip shown, card still shows "הוסיפו יעד לטיול כדי לקבל הצעות." (PO phone, 2026-12-16 11:29).
4. Check 4 clearing: on a "one" card change "משתתף" to "משותף" (dropdown).

## Phone log 2026-12-16
- Check 11 (failure screen): PO "pass".
- Check 12 (sync): PO "pass, socks" on QA Test Trip (rejected גרביים); browser regeneration showed no גרביים.
- Offline gate on QA ללא יעד: PASS (gate text shown offline).
- Check 4 (one card, dropdown set to משותף): PO screenshot 11:33 shows משותף on two "ילדים" cards. Logged as PASS.

## Correction 2026-12-16
- Earlier I wrote that the child cards' dropdown defaulted to משותף, and that "מנשא גב לעפרי" and "דפי צביעה וצבעים" were saved to עפרי instead. That was a misreading: the page text lists every dropdown option, so "משותף" was an option, not the selected value. The card shows עפרי by default, so the saved result was correct. No app bug.

## Later run 2026-12-16 (browser, no PO)
- Check 13 delete (Eyal's view, QA Test Trip, היגיינה): FAIL / BLOCKED. Opened "תיק רחצה בדיקה", pressed "מחיקת הפריט". The dialog stayed open and the item was still listed after the press, twice (second attempt after a page reload). Likely a native confirm the browser pane cannot answer. Not confirmed as an app bug; needs the PO on a phone or a manual check. Single issue for the PO: does "מחיקת הפריט" delete an "each" item on the device?
- Games regression: the games list loads (ההוראות נשמרות מקומית וזמינות גם ללא אינטרנט). המתחזה opens and shows the setup screen (participants, rounds, word pool). Word pool shows "0 מתוך 20 נשארו". Cause not checked (may be the used-up list from 0.9.8). 21 שאלות and the other games not re-run this round.
- Check 12 extra regeneration: not run this round (not run; daily AI quota not checked).

## Phone log 2026-12-16 (11:47–11:51): check 13 delete
- Steps run by PO on the phone, QA Test Trip, היגיינה, אייל's view: opened "תיק רחצה בדיקה", tapped "מחיקת הפריט". PO reports: "it was erased". After closing and reopening the app, the item is still gone (PO: "yes").
- Check 13 delete: PASS (phone). This replaces the browser FAIL/BLOCKED above, which was a browser-pane limitation and not an app bug.

## Remaining checks run 2026-12-16 (browser, after PO "keep going")
- Check 12 (second regeneration, stronger): PASS. Fresh batch of 12 on QA Test Trip, after the earlier rejection of גרביים. No גרביים card. The generation ran from the card (loading steps, then 12 cards, "שימוש בקריאת AI אחת מתוך המכסה היומית המשותפת" line shown). The daily quota count was not read, only the line text.
- Games load check (all 8 games open and show their setup screens, not played through): משחקים list loads; המתחזה (word pool "0 מתוך 20 נשארו"); 21 שאלות (category list and "צריך חיבור" for app-answers); ניחוש הרגעים (5 of 5 participants, 8 sentences each); בינגו לפי מקום (location list, 5 of 5); פנטומימה (25 phrases, offline line); מזכיר לי (start suggestion shown); סיפור בהמשכים (63 words, 6 previous stories); טריוויה על היעד (20 questions, offline line). Not played to the end: a game run needs a full session with the PO's devices.
- Note: בינגו and סיפור show offline-friendly lines that were not tested offline.
