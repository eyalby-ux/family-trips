# Today after the trip ended — scope (`1.3`)

**Document revision:** `V2` · 2026-12-17 · Status: **in `1.3`, built now; kickoff written (`PROMPT_FOR_CLAUDE_CODE_1_3_TODAY_AFTER_TRIP_AND_FIXES_KICKOFF_V1.md`).**
Raised and decided by the Product Owner on 2026-12-16, on the design canvas "היום · אחרי שהטיול נגמר"
(https://claude.ai/artifact/Ud3wbB8dudr1X6KktpBYsG).

## Why

Once a trip's dates are past, Today is almost empty:
- "אין אירועים היום";
- no hotel and no next flight;
- maybe an open task.

It never says the trip has ended. Only the Timeline strip shows "הטיול הסתיים" (`tlStrip()` in `src/v5-app.js`,
checked read-only at `85d8a54`).

## Decisions

1. **A combination of the recap and the wrap-up** (canvas options א + ב, frame "נבחר"). When the open trip has ended,
   Today shows, from the top:
   - **a header:** "ברוכים השבים מ{היעד}", how many days ago it ended, its dates, the number of days and the
     participants;
   - **"נשארו N דברים לסגור"**, each item one tap away:
     - **settle up:** the open balance and who pays whom, linked to marking transfers done;
     - **expenses without a receipt:** their count, linked to that list;
     - **open tasks:** their count, linked to Tasks.

     When nothing is left, this part becomes one line, "הכול סגור".
   - **"מבט לאחור":** hotels, flights, the trip's expenses total, and links to the Bingo boards and the saved stories.
2. **Always, for a finished trip:** whenever that trip is open and its end date has passed, with no time limit.
3. **The next trip is suggested, not opened:** when the user has another trip that hasn't ended yet, a small card at
   the bottom shows "הטיול הבא · בעוד N ימים" with its name and "מעבר לטיול". The app never switches trips by itself.
4. **Build it in `1.3`, now, before the trip** (Product Owner, 2026-12-17; replaces "after the trip" of 2026-12-16).
   `1.3` is promoted by 31 December 2026; if QA isn't clean by then, the trip stays on `1.2` and `1.3` waits.

## Defaults (confirmed by the Product Owner, 2026-12-17)

- Nothing is deleted, archived or locked. The trip stays fully editable, and the rest of the app is unchanged.
- The counts come from data the app already has: balances and transfers (`0.9.5.4`), receipts on expenses (`C6`),
  tasks, saved Bingo boards (`0.9.7`) and saved stories (`0.9.7`).
- An item that doesn't apply is left out, for example no stories saved, or no expenses at all.
- The amounts and names on the canvas are examples.

## Next

~~The `1.3` kickoff~~ Written 2026-12-17, with the "נבחר" frame exported as `MOCKUP_TODAY_AFTER_TRIP_1_3_V1.html`.
`1.3` also carries the two `1.2` QA leftovers, the HMI Low items L1–L10 and code-review findings 4–9 (proposed first).
