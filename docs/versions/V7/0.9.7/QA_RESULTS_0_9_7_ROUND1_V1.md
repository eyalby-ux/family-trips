# QA results — Beta 0.9.7, round 1

Build: 0.9.7-6861efed (verified via About in the built-in pane). Production: 0.9.6.
Trip used: QA Test Trip (participants אייל, פאולה, דניאל, עמית, עפרי). The brief trip "QA ציר זמן · 45 ימים" was not used. תאילנד 2027 was not touched.
Date: 2026-12-13.

## Results by test

| # | Test | Result | Who checked / note |
|---|---|---|---|
| A0 | Back arrow returns to games list | PASS | QA, built-in pane |
| A1 | Default words per turn (3) | PASS | QA, on a trip with no story played |
| A2 | Offline start of a new story | PASS | PO, phone (offline part) |
| A3 | Turn order repeats over a full cycle | PASS | QA (turns 17–21: Dani, Noa, Itai, Michal, Dani) |
| A4 | Swap once per turn | PASS | QA. "No word returns in the same game" not checked |
| A5 | Typed text kept after leaving and returning | PASS | QA (typing); PO (dictation) PASS |
| A6 | Hand-off: "+2 מילים נכנסו לסיפור", next player | PASS | QA |
| A7 | "הסיפור עד עכשיו" shows written text | PASS | QA |
| A8 | Resume a story | PASS | QA (same device); PO (second device) PASS |
| A9 | Out of words: message and "מילים חדשות" | PASS | PO, phone |
| A10 | End story: celebration, text, saved | PASS | PO, phone |
| A11 | Saved stories list ("סיפורים קודמים") | NOT REACHABLE — BUG | See finding 1 |
| A12 | Offline start and play | PASS (partial) | PO, phone |
| B1 | 48 things per place | SKIPPED (PO) | Not counted; needs photos |
| B2 | "לוח חדש" deals a new board | PASS | QA (empty board); PO (board with photos and toast) |
| B3 | Saved board under "לוחות קודמים" | PASS | QA; PO screenshot |
| B4 | Saved board is view only; delete asks first | PASS | PO, phone |
| B5 | Photo upload, including offline then online | PASS | PO, phone (also on another device) |
| B6 | "איפוס" asks first; cancel keeps the board | PASS | PO, phone |
| B7 | Second device shows saved and new boards | PASS | PO |
| B8 | Cap of 10 saved boards | SKIPPED (PO) | Needs photos |
| C | Regression glance | PARTIAL | See finding 2 |
| — | Look and feel | OPEN | PO |

## Findings

1. **Saved stories not shown (A11), bug.** The story ended on phone (QA Test Trip, "סיפור בלי שם") does not appear anywhere on the story game page. The "סיפורים קודמים" entry is not reachable from the story page, the games list, or the icon beside the story title. Confirmed by QA in the pane and by the PO on phone. Request for the development agent: show the saved-stories entry and list the ended story.

2. **Games list label (C), PO to decide.** The brief expects the סיפור בהמשכים card on the games list to show "התחל משחק" / "המשך משחק". The PO sees the label only inside the game. Not logged as a bug yet; PO decision.

3. **Screen jump on the tick step, severity Low.** On the tick step after "סיימתי — לתור הבא" ("סמנו את המילים שנכנסו"), the screen jumps a little when the words are selected. Disposition (PO): fix if possible. Request for the development agent.

## Not tested / skipped

- B1 (48 things per place) and B8 (10-board cap): skipped at the PO's request.
- Look and feel of each 0.9.7 screen: PO.
- A2 online start: not separately recorded in this round.
- A4 "No word returns in the same game": not checked.

## Requests for the development agent

- Finding 1: saved-stories entry and list (A11).
- Finding 3: screen jump on the tick step (Low).
- Finding 2 (label) waits for the PO's decision.
