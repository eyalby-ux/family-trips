# Imposter (המתחזה) - fix summary for the development agent

Release: 1.3 (qa build 1.3-012c5b5c). Source: QA round 1 and round 2 results, owner reports on 19 Dec 2026.
Design mockup (reference only, not app code): https://claude.ai/artifact/KvEDsE1z866ha4nZDzfsii

## Items to fix

1. **Action buttons hidden by the bottom navigation bar (High, FAIL on phone).**
   On the words screen ("אתם המתחזה · הרמז ...", button "הסתרה והעברה ל<name>") and on the reveal screen ("אני <name>, הצגה"), the action button is cut off by the bottom nav bar on some phones. Confirmed with phone screenshots (19 Dec, 08:27).
   Expected: the whole screen fits the viewport, and the action button is fully visible above the bottom nav bar, including with long words and long names.

2. **Game title is too small.** The title "המתחזה" on the game screens should be bigger and bold (owner request, not yet done).

3. **Optional clue setting (Medium, owner request).**
   Setup gets a choice: "עם רמז" (default) or "בלי רמז". Today the clue is always shown.
   - With clue: the imposter sees the category ("הרמז") and the word screen as today.
   - Without clue: the imposter sees no word and no category.
   - Rule (owner, 19 Dec): **without a clue, the imposter cannot start the round.** The round must start with a player who is not the imposter.
   - Setup helper text under the choice: "המתחזה רואה רמז (קטגוריה) או לא רואה כלום." and "בלי רמז, המתחזה לא מתחיל את הסבב."

4. **Expand icon for game instructions (Medium, QA suggestion, all games).** A small expand icon next to the instructions on each game, so users can open more details. Design direction is in the expand-icon mockup (artifact 5fY9iUAieZpu1qby7DPAJ7).

## Acceptance checks (phone, build with these fixes)

- Words screen and reveal screen: action button fully visible, no overlap with the bottom nav, with a long word and a long name.
- Title "המתחזה" is bigger and bold on the Imposter screens.
- Setup shows the clue choice; "עם רמז" is the default; the choice is kept for the game.
- Without clue: no word and no category are shown to the imposter; the round never starts with the imposter.
- With clue: unchanged from the current behavior.

## Not for this fix

- Item 7 (settle-up close-out) and the other open round 1 items are tracked separately in QA_RESULTS_1_3_ROUND1_V1.md.
