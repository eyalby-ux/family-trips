# Release 1.3 — summary for QA, round 4

**Build to test:** `1.3-0ffbe942` on **qa** (Settings › אודות shows it). If the app shows an older build: open qa online once, close it, reopen.
**Not promoted.** Production runs 1.2. Deadline for promotion: 31 December 2026.
**Pushed:** all work is on origin `version/V7` (up to `0ffbe94`).

Thank you for round 3: every Imposter check and the round 2 re-tests (26d, 26c, 16, 7 close-out) passed. This round has two small changes.

## 1. Ready trip
Use the QA trip **"טיול חדש" (10–16 Dec 2026)**, the prepared trip (`QA_PHONE_CHECKLIST_1_3.md`, section 0), 4 participants. Participant names were renamed during your round 3 test (Alpha…Delta); that is fine. Never touch תאילנד 2027 or אתונה - יולי 2027.

## 2. What changed
| Your finding | Decision | What to check |
|---|---|---|
| **1** Long participant name overflows the row (Medium) | **Fixed** | Settings › משתתפים. Give one participant a very long name (the same long test name as before, then restore it). The name wraps over several lines inside its row, the page does not shift sideways, and "השבתה" and the trash button stay on screen. Check also that the same name still wraps in the game's participant picker |
| **2** "הטיול הבא" card missing (U-1) | **Not a bug, by design.** The card belongs to the **after-trip Today** only. A trip that has not started (like "QA ציר זמן", 1–10 Apr 2027) or is in progress shows its normal Today | To test it: open the **ended** prepared trip "טיול חדש" (10–16 Dec). Today must show the "הטיול הבא" card for the other trip. Then change the other "טיול חדש" (15 Dec–5 Jan) start date to a future date and go back to the prepared trip's Today: the card says "בעוד N ימים" (no reload). **Set the date back afterwards** |
| **3** English text in the review note | **Ignored by the owner's decision** | Nothing to test |
| **4** ניקוד on the word and clue | **Built**, but visible only after the word list is rebuilt | See below |

## 3. Testing finding 4 (ניקוד)
The new rule: the word list asks for ניקוד **only** on a word or hint that can be read two ways ("ספר", "שמן"…) and plain everywhere else. Existing lists do not change.
1. The prepared trip already has a list, so you will not see the change until a new list is built. A new list is built when the current one runs out ("המילים נגמרו" → build a new list) and costs one of the day's 10 smart actions. If you do not want to wait for the list to run out, tell development and a fresh list can be arranged.
2. After a new list: play one or two games. Check that ניקוד appears only on a few ambiguous words/clues (not on most), that the word and clue are readable, and that the private screens and the reveal still fit the screen with the button fully visible (same checks as round 3, section D).
3. Check that the imposter's clue still does not give the word away (the clue is never the word, nor part of it, even with ניקוד).
4. If most words carry ניקוד, or the screens no longer fit, report it with a screenshot.

## 4. Still open / not run
- **7** is not reproduced (the close-out passed in round 3).
- Not run yet: **11** (needs an account with no other open trip), **15** (needs the 1.2 build; ask development for the URL), **28** (needs a TIFF), the Imposter long-word case (I-2), and a second phone/small window.
- The failed document "https://www.example.com/" in an old QA trip still needs a manual delete.
- After the trip (not in 1.3): enforcing the content policy, prompt-injection hardening, Storage limits, Hebrew review notes.

## 5. How to report
Each new item with a severity (High / Medium / Low), the device, the build label (`1.3-0ffbe942`) and a screenshot with the top bar cropped (no names or addresses).
