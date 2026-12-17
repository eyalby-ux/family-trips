# Release 1.3 — planning summary (for the planning assistant)

- **Build on qa:** `1.3-5d0b8336`. Production still `1.2-b8409409`. Nothing pushed, nothing promoted.
- **Commits (local):** `9fdebdc` scaffold + tests, `7a1e4c0` Part B, `8a180c5` Part C, `73381e8` Part D, `3d80c5e` `bc62310` `af76e46` `5d0b833` Part A (+ docs `de04597`, `26a061c`).
- **Done:** B1, B2; C: L1, L2, L3, L4, L6, L7, L9; L5 already done in 1.2; L8 not reproduced (single spelling already); D: Today after the trip, all states unit-tested, main path checked live on qa.
- **Gate:** `npm run check` exit 0; `verify-site.mjs` on qa 12/12.
- **Open / waiting for the PO:**
  1. **Part A:** #4, #5, #9, #6a, #6b built (approved list) and on qa; #6c, #7, #8 left for after the trip. Item 8 later needs a console step by the PO.
  2. **L9:** the eight game icons (committed locally ahead of the "show first" rule; easy to change).
  3. **L10:** approve / change / drop the proposal (open Timeline on the current day while the trip is in progress). Screenshots not produced.
  4. **Part D tap on "הוצאות בלי קבלה"** opens the unfiltered Expenses list (the list has no receipt filter). Add a filter in a later release?
  5. Push ("push it") and promotion are the PO's call. Deadline: Production by 31 December 2026.
  6. Phone QA: `QA_PHONE_CHECKLIST_1_3.md`.
- **Carried over:** Production checks on 1.2 (Smart Import as Editor, refusal screen with a non-invited account); the unexplained 13.2 condition.
