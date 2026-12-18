# Release 1.3 — QA phone checklist

Build on qa: `1.3-5d0b8336` (Settings › אודות shows it). Use qa, not Production. Section 1 uses the prepared trip in section 0 — never תאילנד 2027.
If the app still shows an older build: close it, open qa online once, reopen.

## 0. The prepared QA trip — "QA אחרי הטיול 1.3" (qa only, prepared 2026-12-18)
It lives on the Owner's qa account. **Before testing, the Owner shares it with the QA account** (Settings › שיתוף הטיול); the account's address is deliberately not written in this repo. Then open it from "הטיולים שלי" (qa). Never use תאילנד 2027 or אתונה - יולי 2027.

**What is in it:** destination קפריסין; 5–15 Dec 2026 (11 days); participants QA משתתף 1–4 (all "בטיול"); two flights (QA טיסה הלוך 5.12, QA טיסה חזור 15.12); two hotels (QA מלון 1: 5→10.12, QA מלון 2: 10→15.12); three expenses with **no receipt** — QA הוצאה 1 מלון ₪300 (paid by 1), QA הוצאה 2 אוכל ₪120 (paid by 2), QA הוצאה 3 תחבורה ₪80 (paid by 3), all shared by the four; three tasks, two open ("QA משימה 1/2 פתוחה") and one finished. No transfers marked yet, no saved Bingo boards or stories.

**What Today shows as prepared (on 18 Dec, 3 days after the end):**
- "הטיול הסתיים לפני 3 ימים" · "ברוכים השבים מקפריסין" · 5 בדצמ׳ – 15 בדצמ׳ · 11 ימים · 4 משתתפים
- "נשארו 3 דברים לסגור": להתחשבן — QA משתתף 4 ← QA משתתף 1 ₪125 · QA משתתף 3 ← QA משתתף 1 ₪45 · +1, chip ₪175; הוצאות בלי קבלה 3; משימות פתוחות 2
- מבט לאחור: 2 מלונות · 2 טיסות · ₪500 הוצאות (no Bingo / stories links)
- Next-trip card "הטיול הבא · מתקיים עכשיו" (the QA trip "טיול חדש").

**How to reach each state from it** (use the trip's Settings › פרטי הטיול and the normal screens; the days-ago text counts from today):
| State | Do this |
|---|---|
| "אתמול" | set the end date to the day before the day you test |
| "לפני N ימים" | set the end date N days back (N ≥ 2) |
| Three rows | as prepared |
| One row less | finish the 2 open tasks → the "משימות פתוחות" row disappears and the heading says "נשארו 2 דברים לסגור" |
| "הכול סגור" | mark the 3 suggested transfers done ("סמנו כהועבר" on each person's page), add a receipt to each of the 3 expenses (edit → קבלה), finish both open tasks |
| No expenses | delete the 3 expenses → no "הוצאות" tile, no settle row, no receipts row |
| Bingo / stories links | save one Bingo board and one story in the Games tab → the links appear with counts |
| Next trip upcoming | in the QA trip "טיול חדש" set the start date to a future date → "בעוד N ימים" (set it back afterwards) |
| No next trip | only possible on an account with no other open trip (item 11 of the QA list) |

## 1. Today after the trip (past-dated QA trip)
1. Open a QA trip whose end date was 3+ days ago → Today. **Expect:** "הטיול הסתיים לפני N ימים", "ברוכים השבים מ…", dates · days · participants.
2. Set the end date to yesterday → Today. **Expect:** "הטיול הסתיים אתמול".
3. Trip with open balances, expenses without receipt, open tasks → **Expect:** "נשארו 3 דברים לסגור", three rows.
4. Tap "להתחשבן". **Expect:** Expenses, grouped by participant. Settle line shows at most 2 people-lines, then "+N"; the chip shows the total.
5. Tap "הוצאות בלי קבלה". **Expect:** the Expenses list (not filtered — known).
6. Tap "משימות פתוחות". **Expect:** Tasks.
7. Close everything (mark transfers done, add receipts, finish tasks). **Expect:** one line "הכול סגור", no list.
8. Trip with no expenses. **Expect:** no "הוצאות" tile, no "להתחשבן" / "בלי קבלה" rows.
9. Trip with no saved Bingo boards and no saved stories. **Expect:** no Bingo / stories links.
10. With another trip upcoming → bottom card "הטיול הבא · בעוד N ימים", its name, "מעבר לטיול". Tap. **Expect:** switches to that trip; before the tap the app never switched.
11. Other trip in progress → "מתקיים עכשיו". No other open trip → no card.
12. Edit something on the ended trip (add a task). **Expect:** still fully editable; counts update.

## 2. Regression: trips that have not ended
13. Open the trip that is **in progress** → Today, Timeline. **Expect:** exactly as in 1.2 (no "ברוכים השבים").
14. Open an **upcoming** trip (e.g. Thailand 2027). **Expect:** exactly as in 1.2.
15. Open a trip with **no end date**. **Expect:** exactly as in 1.2.

## 3. Part B
16. Open any game page. **Expect:** a closed "איך משחקים" row, whatever the length; tap opens it.
17. Imposter (המתחזה): reveal card. **Expect:** much bigger word; imposter and player screens look identical; a long word wraps, never cut.

## 4. Part C
18. Trip with several destination countries → Today/Settings. **Expect:** "ארץ, ארץ" with a Hebrew comma.
19. Timeline overview. **Expect:** all text readable (13 px), including "+3" in the week grid; stay chips easy to tap.
20. Documents tab with many filters. **Expect:** the chip row fades at the edge; swipe moves it.
21. Settings. **Expect:** the row is "מחיקת הטיול".
22. Expenses (a participant with none). **Expect:** "אין הוצאות עדיין. כדי להוסיף: כפתור ההוספה (+)…"; transfers: "עדיין לא סומנו העברות. כשמעבירים כסף…".
23. Smart Import: add a document. **Expect:** while waiting, no grey "המשך" button; text "אפשר להמתין כאן.". Same wording in Trivia and Pantomime loaders.
24. Games list. **Expect:** a different icon for each of the eight games.

## 5. Offline
25. Airplane mode → open the past-dated QA trip → Today. **Expect:** the same screen, all numbers shown.

## 6. Part A items (#4, #5, #9, #6a/#6b)
26. Sign in with Google on the phone, open a trip, open a PDF, run one Smart Import from a link and from a document. **Expect:** all work as in 1.2 (the CSP only reports, it blocks nothing).
27. Smart Import from a normal hotel/booking link. **Expect:** works (the SSRF check refuses only internal addresses).
28. Import a scanned TIFF if you have one. **Expect:** works; a huge one says it is too large.
29. Admin (Owner): the "delete account" action is unchanged for a normal address.
