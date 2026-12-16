# Kickoff — Release 1.1: the overall HMI check, then the real-phone checks

This is an authorized kickoff, to start **now**: `1.0-a0e1432d` is on Production and `origin/version/V7` is at
`85d8a54`. **The Thailand trip starts on 7 January 2027, and `1.2`, the real-trip acceptance, is next week.** So `1.1`
must fit in a few days. **No new features**: only fixes to existing screens.

**Attached:**
- `FAMILY_TRIPS_RELEASE_1_0_TO_1_2_SCOPE_V1.md`: decision 8 (the HMI check) and the `1.1` section.
- `MVP_DELIVERY_PLAN_CURRENT_STATE.md` (`V231`).

## 0. Before starting

- Copy this kickoff and its attachments into `docs/versions/V7/1.1/` and commit them, documentation only, before any
  code. Put the plan at `docs/roadmap/MVP_DELIVERY_PLAN_CURRENT_STATE.md`.
- Version `1.1`; build identifier **`1.1-<build-hash>`**.
- Push only when the Product Owner tells you to.

## Part A — the HMI check (scope decision 8)

### A1. Run the critique

- **Use the design-critique skill**: the Product Owner's plugin skill
  `64191f50-3277-408e-9eca-3ef47f62a254:design-critique`. **If it isn't available in your environment, stop and tell
  the Product Owner before doing anything else.** Don't replace it with a review of your own.
- Run it on `qa` (the `1.0` build), at phone size (390 px wide), in Hebrew, right to left, on "QA Test Trip". Cover
  these screens:
  - Today;
  - Timeline (day and list);
  - an item's page (hotel, flight, activity);
  - Documents and a document's viewer;
  - Smart Import (choose, analysing, review);
  - Expenses (dashboard, the quick-add form, the משתתף view with the balance bar, a participant's page, transfers);
  - Packing (with the participant carousel and "הצעות ציוד", including its review screen);
  - Tasks and Shopping;
  - Settings (trip, participants, invitations, "אודות");
  - the games list;
  - the main screens of each game: Trivia, Bingo, Pantomime, מזכיר לי, ניחוש הרגעים, 21 שאלות, סיפור בהמשכים,
    המתחזה.
- Look especially at:
  - readability and contrast;
  - touch targets (at least 44 px);
  - spacing and alignment;
  - consistent buttons, chips and headings across screens;
  - right-to-left layout and mixed Hebrew/English text;
  - empty, loading and error states;
  - copy that is unclear or not gender-neutral;
  - anything that needs scrolling to reach the main action.

### A2. Report first, then wait

Write `HMI_CRITIQUE_1_1.md` in `docs/versions/V7/1.1/`. It holds:
- **every finding, ranked High / Medium / Low**, each with its screen, a screenshot, what's wrong and the proposed
  fix;
- **the proposed fix list for before the trip:** every High finding, plus the Medium findings that are small (copy,
  spacing, contrast, touch targets). Mark each one with a rough size (S or M);
- **the "after the trip" list:** the larger Medium findings and all Low ones.

**Send the Product Owner the summary and the fix list, and wait for their approval.** Don't change any code until they
approve. They may move items between the lists.

### A3. Fix what was approved

- Fix only the approved list, in the app's existing style and components.
- Keep the existing tests green, and add render tests for the screens you change (`tests/release-1-1.mjs`).
- Deploy to `qa` as `1.1-<build-hash>` and update `HMI_CRITIQUE_1_1.md` with what was fixed (before and after
  screenshots).

## Part B — the real-phone checks (scope, `1.1` section)

The Product Owner and QA run these on real phones on `qa`, after Part A's fixes. **Write the checklist
`QA_PHONE_CHECKLIST_1_1.md`**, one short step per line, each with the expected result. Fix whatever fails. The checks:

1. **Offline games**, played to the end where the game allows it: Bingo, Pantomime, ניחוש הרגעים, 21 שאלות in "משתתף
   עונה", סיפור בהמשכים and המתחזה, both from a saved list.
2. **המתחזה on a second device:** the same game, resumed.
3. **סיפור בהמשכים:** no word returns in the same game.
4. **Bingo:** the 48 things per place, and the 10-board cap.
5. **Cold start with no connection:** the installed app opens, and the trip's data and documents open.
6. **Two phones after one was offline:** an item added offline appears on the other phone after reconnecting.
7. **A failed AI call gives the quota back:** use a real failure if one can be produced safely, otherwise say why
   not.
8. **Carried from `1.0`:** a non-invited Google account is turned away (an incognito window is enough).

## Also

- Delete the throwaway trip "QA rules check (delete me)", or tell the Product Owner to.

## Quality gate and deployment

Run the full gate (`npm run check`, the full suite and the production build). Deploy to `qa` as `1.1-<build-hash>`.
**Don't promote it to Production.** Write the report, the QA brief and a short summary for planning in
`docs/versions/V7/1.1/`.

## Report back

- **After A2:** the critique summary and the proposed lists (then wait).
- **After A3 and B:** the commits and build identifier; what was fixed; every changed Hebrew string; the checklist
  results with any fix made; and anything left for after the trip.
