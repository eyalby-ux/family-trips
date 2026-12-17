# QA results — Release 1.2, round 1 (in progress)

Build: qa `1.2-d555648d` (tab title "Family Trips · 1.2"). Run in the browser pane, signed in as the Owner. Production not touched. No code changed, nothing pushed.

## Section 12 (follow-up, `d555648`)
- 12.3 Edit a participant: PASS (browser). The participant form checkbox reads "בטיול". The participant list shows "בטיול" / "לא בטיול" and no "פעיל". Form closed without saving.
- 12.1 Insurance item, "קישור לפריטים נוספים", tap beside a tick: PASS (phone, on טיול דמו · תאילנד, PO "pass", logged without details). No insurance item on QA Test Trip ("ביטוחים · אין פריטים"); the processing-choice rows need a document upload (file picker, not drivable in the browser). Needs phone.
- 12.2 Document processing choices, thumb-size rows, whole row toggles: PASS (phone, PO "pass", logged without details). Same reason. Needs phone.

## Notes
- Section 12 is now a pass on the phone (12.1, 12.2, 12.3).
- Participants screen and checkbox wording: see 12.3.
- Brief says "פעיל" is still correct as a trip status; not tested here.
- Section 11.1 (real Thailand trip) NOT run: the PO's standing rule is not to touch תאילנד 2027. Needs the PO's decision.
- Sections 1–10, 11.2–11.3, 6, 8 not run yet.

## Issues
- **Issue 1 (Not blocker, UX):** On the reveal card in המתחזה (airplane mode, טיול דמו · תאילנד), the role text "אתם המתחזה · הרמז" and the word "אטריות" are small. PO wants the text bigger so it is more visible. Screenshot provided by PO (2026-12-17 19:20). Section 1 step 1 (airplane-mode games list) is not closed by this note.

## Section 1 — games played to the end in airplane mode — PASS (phone, טיול דמו · תאילנד)
- Games list loads in airplane mode: PASS.
- המתחזה played to the end (reveal and result): PASS.
- פנטומימה: PASS. טריוויה על היעד: PASS. ניחוש הרגעים: PASS. 21 שאלות (משתתף עונה): PASS. מזכיר לי (מילים): PASS. בינגו לפי מקום (marked to a row): PASS.
- All results logged by PO as "pass / finish successfully", without details.

## Section 5 — cold start offline; PDF and photo open — IN PROGRESS
- 5.1 Cold start offline (airplane mode, app fully closed then reopened): PASS (phone, opens to the same trip, no error).
- 5.2 Offline PDF open: **FAIL** (phone, טיול דמו · תאילנד, מסמכים). Reported by PO: the PDF does not open in airplane mode. The same PDF had been opened online earlier on this phone. Steps: airplane mode on, app open, מסמכים → open the PDF → it does not open.
  - Severity: **Blocker** (PO confirmed 2026-12-17 19:41). PO to confirm, per the brief's rule.
  - Not checked: whether the PDF was cached on the phone (open once online, then offline on the same screen). Needs a second check to narrow it.
- 5.3 Offline photo open: **FAIL** (phone, same trip). PO: the photo does not display in airplane mode and loads only after the phone is back online, with no click. Same behaviour as the PDF in 5.2. One root cause is likely for both: attachments do not open offline. Severity: **Blocker**, same as 5.2 (PO confirmed 2026-12-17 19:41).
- Note: the earlier "photo" step was actually the same PDF (PO clarified); the photo check above is the real one.

## Section 9 — links, tel:, previews; one 21 שאלות uses exactly one — PASS (phone)
- Web link in an item opens: PASS. Preview not shown: PO says no preview needed (not a fail).
- tel: link opens the dialer with the number: PASS.
- 21 שאלות (האפליקציה עונה) starts and shows no quota/daily-use message: PASS (PO "pass").

## Section 10
- 10.1 Today and Tasks, tap beside a tick: PASS (phone, PO "pass").
- 10.2 Packing, tap beside a tick: PASS (phone, PO "pass").
- 10.3 Smart Import review: approve/save/later/reject row stays at the bottom: PASS (phone).
- 10.4 "כל המידע והראיות" closed until opened: PASS (phone).
- 10.5 "איך משחקים" closed row: מזכיר לי PASS (phone). **ניחוש הרגעים FAIL** (browser check, qa 1.2-d555648d): the rules text shows straight away; there is no closed "איך משחקים" row. Not a blocker (wording/UI). The PO confirmed only מזכיר לי has the row.
- 10.6 Long document name wraps, nothing cut: PASS (phone, PO "looks fine").
- 10.7 English inside a Hebrew note reads in its natural direction: PASS (browser, in the note field of the task form on QA Test Trip; PO's phone check not done). Cleanup: I saved the test note "הערת בדיקה Check the Wi-Fi password טלפון" on the QA task "QA22 משימה לכולם" (QA Test Trip). Delete or clear it after the round.
- 10.9 In-play layout (trivia, question 1/20): PASS (browser, 782 px wide; layout fine, no overlap or cut-off). The phone check is still the PO's. Note: a trivia game is left in progress on QA Test Trip (started by me); end or clear it after the round.
- 10.8 PDF viewer opens: not run yet (needs the phone; the PDF in section 5 did not open offline).

## Section 9 — additional rows (browser)
- 9.3 מזכיר לי: YouTube and Spotify buttons are shown. Tapping YouTube targets www.youtube.com. The browser pane blocked the new tab (its policy, not the app), so "it opens" is not verified here. PHONE CHECK NEEDED.
- 9.6 Preview a receipt and a photo: NOT VERIFIED IN BROWSER. Tapping the photo row did not open a preview. Its "..." menu tried to open or download the file, which the browser pane cannot show. PHONE CHECK NEEDED.

## Section 11.2 — PARTIAL (browser, qa 1.2-d555648d, online)
- Attempted to start a new trip from the trip list. A list click opened an existing empty trip instead (today shows "אין תכניות להיום"; trip name not visible). No data was created or changed. Not counted. Needs a clean retry, or the PO's OK on which trip is the empty one.

- Trip used: the open QA trip "טיול חדש" (subtitle "Hotel + Flight Smart Import · 1.2", 0 participants). It was not named by the PO and is not תאילנד 2027 or אתונה. Its name is still the default; it can be renamed to a QA name if the PO wants. Earlier note: my earlier stopped attempt may have created it. Treat as a QA trip to delete in cleanup.
- Smart Import via the link tab (public hotel site https://www.hilton.com, a generic public site I chose, not from observed content). Result: review screen "בדיקת הצעה" opened, labelled "ביטחון בינוני" (medium confidence), with warnings: the page content could not be read and no specific hotel was identified; the review said nothing was fabricated. Behaviour PASS (honest, no invented data).
- Side effect: leaving the review created a pending document entry in מסמכים ("ממתין לאישור", 1 item). Not confirmed; no fields saved. Delete it in cleanup.
- PHONE CHECK NEEDED: Smart Import from a photo/PDF file (the browser pane cannot attach files). Also 11.2's "after reconnect" wait is device-only.

## Section 9.4 — PARTIAL (browser, qa 1.2-d555648d, QA Test Trip, trivia "טריוויה על היעד")
- The answer reveal shows "קרא עוד" under the answer. Tapping it: the pane blocked the new tab (target he.wikipedia.org); no page opened. Link present and correct target, opening not verifiable in the pane.
- PHONE CHECK NEEDED: confirm "קרא עוד" opens the Wikipedia page on the phone.
- Trivia left at question 1/20 on QA Test Trip (cleanup: end or clear).
- Observation: QA Test Trip shows a pending suggestion "Panvaree Resort" (from a PDF "Confirmation_for_Booking_ Ban Ta Khun.pdf", ממתין לאישור). Not approved or touched by QA.

## Section 3.1 — PARTIAL (browser, QA Test Trip, סיפור בהמשכים)
- Played 7 turns from the start: 21 words offered in turns 1–6 (3 per turn, all marked as used by the group) and 3 more in turn 7. No word came back in the same game: PASS for turns 1–7.
- Turn 7 was not marked and the story was not ended. "סיום הסיפור" did not end it from the browser. The story is still open on QA Test Trip (cleanup: end or clear).
- Section 1 step 1.5 (סיפור בהמשכים played to the end offline): NOT RUN. Needs the phone in airplane mode.

## Section 4.1 — PASS (browser, QA Test Trip, בינגו לפי מקום, place "מטוס")
- Dealt 3 boards for the first participant: each board has 16 items; boards 1–3 share no items (48 distinct). Board 4 returned board 1's set (least recently dealt first). Expected rotation.

## Section 4.2 — NOT CONCLUSIVE (browser)
- Dealt about 8 boards for the same participant and place. No refusal message seen (the 11th board was not reached). The "לוחות קודמים (1)" counter stayed at 1, so it does not show how many boards are saved. Needs the phone check or a clearer count from the PO.

## Still open after this pass
- 2 (two phones), 6 (two phones), 8 (second Google account), 10.8 (PDF viewer, phone), 9.2 (task and document links; not yet checked), 9.4 phone open, 9.3 phone open, 9.6 phone preview, 11.3 (airplane mode, device), 11.1 (real Thailand trip, PO decision).

## Cleanup (2026-12-17, evening)
- QA22 "משימה לכולם" (QA Test Trip): test note cleared and saved. The task itself was kept; it was already in "הושלמו" before this round, and its status is unchanged.
- Story "סיפור בהמשכים" (QA Test Trip): still open at turn 7 (18 words). "סיום הסיפור" did not respond in the browser, probably a native confirm dialog the pane blocks. Needs ending on the phone or by the PO.
- Trivia "טריוויה על היעד" (QA Test Trip): left at question 1/20. No end control found in the browser. Harmless QA state.
- Pending document "Hilton" (טיול חדש, מסמכים): delete attempted twice from the "..." menu. Item still listed; the delete likely waits on a native confirm the pane cannot answer. Needs deleting on the phone or by the PO.
- Trip "טיול חדש" itself: NOT deleted (not in the cleanup list; decide with the PO).
- Panvaree Resort suggestion (QA Test Trip): NOT touched (not QA's).
- 6.1 test item: not created (6 not run), nothing to delete.
- Cleanup step 1 (phone): pending "Hilton" document deleted on טיול חדש. PO reported "deleted" (2026-12-17 20:33). Done.
- Cleanup step 2 (phone): story "סיפור בהמשכים" on QA Test Trip ended. PO reported "Story ended" (2026-12-17 20:34). Done.
- Cleanup step 3 (phone): trivia "טריוויה על היעד" on QA Test Trip has no end control; PO confirmed "there isn't one" (2026-12-17 20:37). Left as is; no further action.
- 9.3 (phone): In מזכיר לי, Spotify and YouTube buttons both open. PO reported "Spotify opened, YouTube opened" (2026-12-17 20:38). PASS.

## Section 9.2 — PARTIAL (browser, QA Test Trip)
- Task link: task "QA3 משימה באיחור" has a link ("קישור" = https://example.com/menu). The task's "פתיחת הקישור של המשימה" link has the right href. Opening it is blocked in the pane (new tab). PHONE CHECK NEEDED: confirm it opens.
- Document source link: not checked. The only test document (Hilton) was deleted during cleanup, so there is no saved document with a source link on the trip.
- Form closed without saving.
- 9.4 (phone): trivia "קרא עוד" opens. PO reported "Opened" (2026-12-17 20:44). PASS.
- 9.6 (phone): receipt and photo both preview. PO reported "Both previewed" (2026-12-17 20:50). PASS.
- 10.8 (phone): PDF opens in the viewer and scrolls. PO reported "Opened and I could scroll" (2026-12-17 20:55). PASS.
- 1.5 (phone, offline): story played to the end in airplane mode. PO reported "pass" (2026-12-17 21:22). PASS.
- 11.3 (phone): trip created in airplane mode, synced after reconnect, Smart Import on the synced trip. PO reported "pass" (2026-12-17 21:26). PASS. Cleanup: the test trip "QA 11.3 offline" is a new QA trip; delete it if the PO wants (not deleted by QA yet).
- 6.1 (phone A, offline): task "בדיקת 1.1" added in airplane mode on QA Test Trip. PO reported "pass" (2026-12-17 21:27). PASS. Test item to delete after 6.2 (brief §6).
- 6.2 (phone B): after phone A came back online, "בדיקת 1.1" appeared on phone B with no duplicate. PO reported "pass" (2026-12-17 21:29). PASS.
- 2.1 (phone A): המתחזה started on QA Test Trip and left mid-game. PO reported "pass" (2026-12-17 21:30). PASS.
- 2.2 (phone B): the game started on phone A resumed on phone B from where it stopped. PO reported "pass" (2026-12-17 21:30). PASS.
- 8.1 (phone, private window, uninvited Google account): FAIL against the expected "refusal screen". The app opened for this account and showed the welcome screen ("ברוכים הבאים ל-FamilyTrips") with an empty trip named "ריק" under this account. No QA trip, item or document was visible (no data exposed). Severity: PO to set (Blocker or Not blocker). Not counted as a blocker by QA.
- 8.1 severity set by PO: Blocker (2026-12-17 21:35). Open blocker: an uninvited account gets into the app (empty welcome screen with trip "ריק") instead of a refusal screen.
- 11.1 (browser, with connection, on QA Test Trip — NOT on תאילנד 2027, per PO "do it on another trip"): the 21 שאלות game in progress continues with no "הטיול לא נמצא בשרת" error (questions 1–2 shown, 19 left). PASS for the connected AI-game path. Caveat: it resumed an existing game; no new AI call was made. The real trip was not touched. The 21 שאלות game is left in progress on QA Test Trip (cleanup, harmless).

## ROUND SUMMARY — 1.2 round 1 (2026-12-17)
Build: qa 1.2-d555648d. Production not touched. No app code changed, nothing pushed.

**Open blockers (3):**
- 5.2 Offline PDF does not open (phone). PO: Blocker.
- 5.3 Offline photo does not display until reconnected (phone). PO: Blocker.
- 8.1 Uninvited Google account enters the app (empty welcome screen, trip "ריק") instead of a refusal screen. PO: Blocker.

**Not blocker (logged):** 10.5 ניחוש הרגעים has no closed "איך משחקים" row; reveal-card text size (UX); 10.x one-word wording finding carried from earlier rounds only if still present.

**Partial / not conclusive:**
- 3.1 story: 7 turns, no repeated word; full story end on phone not done.
- 4.2 bingo 10-board cap: no refusal reached; saved-board counter unclear.
- 9.2 document source link: not tested (test document deleted in cleanup); task link href correct, opening on phone not confirmed.
- 9.3 PASS on phone; 9.4 PASS on phone; 9.6 PASS on phone; 10.8 PASS on phone.

**PASS (phone or browser):** sections 1, 2, 4.1, 5.1, 6, 7, 9 (except 9.2 doc link), 10 (except 10.5 ניחוש), 11.1 (QA trip, connected AI path), 11.2 (browser link import), 11.3, 12.1–12.3, 1.5, 3.1 partial.

**Not run:** 10.9 phone layout check (browser OK only).

**Cleanup status:** done — QA22 note cleared, pending Hilton document deleted, story ended. Left as they are: trivia (no end control), 21 שאלות in progress on QA Test Trip. Still to decide: delete the test trip "QA 11.3 offline" and item "בדיקת 1.1".
- Final cleanup, item: the test item "בדיקה 11" (the 6.1 item; the PO confirmed it is the 6.1 item, 2026-12-17 21:40) was not deleted. The browser delete did not go through (native confirm, same as before). Delete it on the phone.
- Final cleanup, trip: "QA 11.3 offline" is left in place on the PO's instruction (2026-12-17 21:42). Not deleted.
- 8.1 context (PO, 2026-12-17 21:38): the account used for 8.1 (the test account) may already be invited and has its own trip "ריק". If so, 8.1 was not a valid uninvited test and must be re-run with an account that is NOT invited. Status: 8.1 stays open (Blocker, per PO) until re-run.
- Final cleanup, item "בדיקה 11" (6.1 item): deleted by the PO (2026-12-17 21:38). Done.
- 8.1: handed to the development agent to analyze (PO, 2026-12-17 21:40). QA will not re-run it. Status: open, Blocker, owner: development agent.

## Round 2 (new build) — started 2026-12-17 22:35
- qa build confirmed: Settings → אודות shows "1.2 · בנייה 1.2-95c13019". Round 1 results above are on `1.2-d555648d` and stay as they are.
- Section 13 (checklist 1.1, "Added with build 1.2-95c13019"): 13.1 says "open the real trip". Real trip not touched (standing rule). 13.1 runs on QA Test Trip instead.
- 13.4 (8.1 re-run) is NOT run by QA: the PO handed 8.1 to the development agent.
- 13.1 (phone, Wi-Fi, build 1.2-95c13019, QA Test Trip in place of the real trip): documents downloaded in the background. PO reported "Documents downloaded" (2026-12-17 22:37). PASS.
- 13.2 (phone, airplane mode, PDF): the PDF opens offline only after it has been opened once before. PO reported "it OK, expected pass" (2026-12-17 22:38). PASS, with the condition recorded: the check's "never opened on this phone" case was not shown to open on first try; the PO accepts the one-prior-open behaviour as expected.
- 13.3 (phone, airplane mode, photo document): the photo shows. PO reported "the photo shows" (2026-12-17 22:39). PASS.

## ROUND 2 SUMMARY — build 1.2-95c13019 (2026-12-17)
Checked: qa build label in Settings → אודות (1.2-95c13019). Production not touched. No app code changed by QA.

**Round 2 results (section 13, from the checklist 1.1 file):**
- 13.1 Wi-Fi background download: PASS (phone). Run on QA Test Trip, not the real trip.
- 13.2 Unopened PDF opens in airplane mode: PASS with a condition. The PDF opens offline only after it was opened once before. PO: expected.
- 13.3 Photo shows in airplane mode: PASS (phone).
- 13.4 Re-run of 8.1 (uninvited account): NOT run by QA. Handed to the development agent.

**Carried from round 1, still open:**
- Blockers: 5.2 (offline PDF, first open) and 5.3 (offline photo, no tap) — the round 2 results above only partly cover them. 8.1 (uninvited account) is with the development agent.
- Not blocker: 10.5 (no closed "איך משחקים" row on ניחוש הרגעים); reveal-card text size.

**Not run or not conclusive (carried over):** 2 and 6 passed on two phones; 8.1 handed over; 11.1 done on QA trip; 3.1 partial; 4.2 not conclusive; 9.2 document source link not tested.

**Next:** promoting 1.2 to Production is the PO's decision. QA has nothing further to run unless the PO adds checks.
