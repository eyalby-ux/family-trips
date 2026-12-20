# Release 1.3 - closing summary for development

Date: 20 Dec 2026.
Final QA build: qa `1.3-0ffbe942`.
QA did not change app code, push, promote, or touch Production.
Results: QA_RESULTS_1_3_ROUND3_V1.md, QA_RESULTS_1_3_ROUND4_V1.md (both in docs\versions\V7\1.3\).

## Verified and closed

| Item | Result |
|---|---|
| Imposter: action buttons fully visible above the bottom bar (round 3, High) | PASS on phone |
| Imposter: long word and long name keep the button visible (I-2) | PASS on phone |
| Imposter: landscape, the button stays reachable | PASS on phone |
| Imposter: optional clue setting ("עם רמז" default, "בלי רמז") | PASS on phone and browser |
| Imposter: no clue, imposter sees no word and no clue | PASS on phone |
| Imposter: the imposter never starts the round (three no-clue games, plus one) | PASS on phone |
| Imposter: reveal with no clue shows the imposter and the word only | PASS on phone |
| Imposter: clue game, reveal and "משחק נוסף" keep the clue choice | PASS on phone |
| Imposter: bigger, bold title | PASS (browser, round 3) |
| Round 2 re-tests: 26d review note readable, 26c link wraps, 16 rules row | PASS on phone |
| Item 7: settle-up close-out, receipts, tasks, "הכול סגור" | PASS on phone |
| Finding 1: long participant name wraps inside its row | PASS (browser, owner on phone) |
| Finding 2: "הטיול הבא" card on the ended trip, and "בעוד N ימים" | PASS (owner, verified on the phone) |
| Round 4 build check 1.3-0ffbe942 | PASS |

Removed or dropped by the owner: item 28 (TIFF, not relevant), items 11 and 15 (untested, dropped).

## Open at close

1. **Finding 4, ניקוד on the word and clue: NOT CONCLUDED.**
   - The rule is in commit `0ffbe94`: ניקוד only on words or hints that can be read two ways, and the length limit is now 40 characters.
   - The owner rebuilt the word list on the phone and played four games: no ניקוד seen.
   - The browser pane played one game on the rebuilt list (20 of 20): "מזוודה" with clue "בגדים". Neither is ambiguous.
   - Ten games were not completed. The pane can't start a new game while one is in progress.
   - Needed from development: confirm that the rebuilt list receives the new rule, for example by checking the words returned by the list builder for an ambiguous word such as "ספר" or "שמן". Then QA re-tests with the same list.

2. **Documentation mismatch.** `IMPLEMENTATION_REPORT_1_3.md`, the round 3 table, line 118, says finding 4 is "Not built". The owner section below it says "built". Please correct line 118.

3. **Finding 3, English text in the review note: ignored by owner decision.** Not for 1.3. Owner decision recorded in the implementation report.

4. **Suggestions from QA that were built or not built, for the record:**
   - Expand icon next to "איך משחקים" (suggestion, Medium): not verified in round 4. Mockup: https://claude.ai/artifact/5fY9iUAieZpu1qby7DPAJ7
   - Imposter setup and no-clue mockup (reference only): https://claude.ai/artifact/KvEDsE1z866ha4nZDzfsii

## Notes for the next release

- Test data: the QA trip "טיול חדש" (10–16 Dec 2026), participants Alpha, Bravo, Charlie, Delta. Do not touch תאילנד 2027, אתונה - יולי 2027, or "הופעות ואירועים" (not a QA trip).
- The browser pane could not start a new Imposter game while one was in progress. This is a QA tool limit, not an app bug.
- After the trip: the Hebrew review notes question (finding 3), and any ניקוד follow-up.
