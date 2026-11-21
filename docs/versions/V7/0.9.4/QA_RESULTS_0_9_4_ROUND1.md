# 0.9.4 — QA round 1 results and requests for the Development Agent

Date: 2026-11-21. Build tested: `0.9.4-cbc99515` on `qa` (not promoted; Production runs `0.9.3.3-5cf52fda`).
Full decision and test log: `PO_DECISIONS_0_9_4.md` (same folder). Brief: `docs/versions/V7/0.9.4/QA_LIVE_TEST_REMAINING_V1.md`.

## Passed in round 1

- Build check (Settings → אודות shows `0.9.4-cbc99515`).
- Resume of the leftover writing session ("המשך כתיבה"): the picker count is right (Eyal 1/3, others 0/3).
- Picker layout: the left-edge cut in the screenshot was a crop, not a layout problem.
- Writing (item 2): live counter and "הבא" range gate behave as expected; keyboard and caret stay put while the counter updates; controls are one-thumb reachable.
- Turn-start screen (item 2): scoreboard and נכון! / דילוג are one-thumb reachable.

## Change requests to build now (PO, 2026-11-21)

1. **P94-P1 — sound and vibration at time-up.** When the turn timer reaches 0:00, the game plays a sound and the phone vibrates. Only at time-up: no warning sounds before it. Not built on `0.9.4-cbc99515`.
2. **P94-P2 — replay and view sentences for finished games.** From a finished game's history card:
   - (a) View the sentences of the finished game.
   - (b) "Play again" reuses the saved sentences of that game (no new writing round).
   Not built on `0.9.4-cbc99515`.

## Still to test in the next round

- Item 2: no horizontal scroll on the setup rows and the manual-team list (RTL alignment).
- Item 2: screen lock or app switch for about 20 seconds mid-turn; the countdown must be correct afterwards.
- Item 2: the winner animation runs smoothly twice.
- Items 1 and 3–10 of the brief (concurrent phones, offline, round change, tie, describer rotation, close mid-turn, frozen editing, regression, Hebrew copy).

## Request for the next round

Create a game ready to play on the QA trip, with sentences already written, so the next round can start at the turn-start screen. The QA trip should have 4 or more participants.
