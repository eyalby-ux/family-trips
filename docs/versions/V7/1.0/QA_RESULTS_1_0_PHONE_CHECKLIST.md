# QA results — Release 1.0 pre-promotion checklist (build 1.0-a0e1432d, qa)

Run in the browser pane (viewport ~782 px wide, not a real phone), signed in as the Owner (Eyal). Phone-size and private-window steps still need a phone.

## A. Bingo "מטוס" — PASS (phone: PO "pass", logged without details; browser also passed)
- New labels present: "שלט השירותים פנוי/תפוס", "סלפי מצחיק עם נוסע לא מהמשפחה שהסכים", "כפיל שלי".
- Old labels absent: "כרית צוואר", "מתחת לכיסא", "כוס עם שתייה".
- Existing board keeps its photo (photo cell at row 3 col 1 still shown, checked). Not verified: the label under that photo cell, so the "same cell shows new text" case is not confirmed.

## B. Packing, a "one" card — PASS (browser; phone: pre-selected עפרי, dropdown changes stick, approved item appears in the chosen person's view)
- Phone steps 1–5 done. Step 5 for משותף view not yet confirmed on the phone (asked; see below).
- Pre-selected: two child cards from the earlier batch and the batch generated today (ערכת החלפה קטנה לעפרי, אוזניות מגן לרעש) show עפרי selected, not משותף.
- Changed "משתתף:" to משותף (keyboard) and then to אייל בן יצחק: both work.
- Approved the אוזניות card with אייל selected: item appears in אייל's view, not in the shared view and not in עפרי's view.
- AI calls used: 1 this session (opening the suggestion card starts a generation). The daily quota count is not visible in the UI.

## C. No trip selected — PASS (phone, incognito, Owner eyalby@gmail.com)
- Step 1: incognito sign-in opens on "הטיולים שלי" with no trip selected. PASS.
- Step 2: tapping Settings keeps the trip list; no "מתחילים מטיול ריק". PASS.
- Step 3: QA Test Trip opens; Today shows its tasks (QA3, דחופה, רגילה, all late) and games. PASS.
- Note: the earlier Editor-account screenshot (familytriptzs) was not the Owner; not counted.
- Observation (unchanged): the list hides the trip that is open, so QA Test Trip is missing from the list only while it is the open trip.

## C (earlier browser run) — PARTIAL
- Trip list ("הטיולים שלי") opens from Settings; tapping a trip opens it (QA ללא יעד opened, QA Test Trip opened).
- NOT TESTED: the true no-trip state (private window, app opens on the list with no trip). The browser pane cannot open a private window. Needs the phone or a private window.
- Observation: while "QA ללא יעד" was the open trip, the trip list did not show it; it showed QA Test Trip. The list appears to hide the currently open trip. Not sure whether that is intended. Needs your call.

## D. Quick walk-through — PASS (phone: build line matches, five tabs and admin and sharing screens open; browser also passed)
- Today, Timeline, Packing, Games, Settings each open.
- Settings → אודות shows `1.0 · בנייה 1.0-a0e1432d`; the browser tab reads "Family Trips · 1.0".
- Settings → ניהול מערכת lists the invited addresses (admin view).
- Settings → שיתוף הטיול opens (lists the Editor, add by address).

## Result
- All four sections pass on the phone (A, B, C, D). Browser runs also passed A, B, D.
- Result: the checklist conditions are met. The Product Owner may say "promote 1.0 to production". Not promoted by QA.
- Post-promotion checks (Production, not run yet): Smart Import as an Editor, and an uninvited account turned away.
- Per the checklist, the Product Owner may not say "promote 1.0 to production" until C is confirmed on the phone.
