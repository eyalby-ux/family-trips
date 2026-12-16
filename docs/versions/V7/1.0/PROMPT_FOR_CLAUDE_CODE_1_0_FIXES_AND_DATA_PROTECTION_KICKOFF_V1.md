# Kickoff — Release 1.0: fixes and data protection (the first of 1.0 / 1.1 / 1.2 before the Thailand trip)

This is an authorized kickoff, to start **now**: `0.9.9-4c253992` is on Production and `qa` is free.

**The Thailand trip starts on 7 January 2027.** The Product Owner replaced the planned "RC 0.10" with three small
releases:
- `1.0`: fixes and data protection (this kickoff);
- `1.1`: an overall HMI check with the design-critique skill and its fixes, then real-phone offline and
  second-device checks;
- `1.2`: the real-trip acceptance, **next week**.

So keep `1.0` small and finish it this week. **No new features.**

**Attached:**
- `FAMILY_TRIPS_RELEASE_1_0_TO_1_2_SCOPE_V1.md`: the decisions and what planning checked in the code.
- `MVP_DELIVERY_PLAN_CURRENT_STATE.md` (`V228`).

## 0. Before starting

- Copy this kickoff and its attachments into `docs/versions/V7/1.0/` and commit them, documentation only, before
  any code. Put the plan at `docs/roadmap/MVP_DELIVERY_PLAN_CURRENT_STATE.md`.
- Set the version to `1.0` (`package.json`, the "אודות" label). Build identifier: **`1.0-<build-hash>`**.
- Checked by planning at `2fe6d08` (read only):
  - **Trip delete:** `firestore.rules` already allows it only to the Owner (`allow delete: if isInvited() &&
    isOwner(resource)`). Changes to `ownerUid` and `editorEmails` are guarded too.
  - **Erase:** "מחיקת נתוני הטיול" is ordinary deletes in the trip's subcollections, which an Editor may do one at a
    time. `isTripOwner()` blocks the erase in the app (`0.9.3.1`).
  - **Sign-in:** both the app and Smart Import read `invitations/{email}` (`smart-import-auth.mjs`; the
    `FAMILYTRIPS_ALLOWED_EMAILS` env var is gone since `0.7.5`). The Owner invites people in the app.
- Push only when the Product Owner tells you to.

## 1. Permissions (scope decision 3)

- **Confirm on `qa` with the Editor account** that deleting the trip is refused by the rules, not only hidden in the
  app. Try it directly against Firestore with the Editor's token, not through the UI.
- **Confirm that an Editor can't change `ownerUid` or `editorEmails`.**
- **Erasing the trip's data:** say whether any rule-level protection is possible that doesn't block an Editor's
  normal single deletes (for example, a rule on a marker the erase writes first, or erasing through a function that
  checks the Owner). Propose the smallest one. **Don't build it without the Product Owner's OK**: report first. The
  app-level block stays as it is.

## 2. Backup and restore (decision 7)

- **Report what exists today** to recover a trip if data is lost, for example:
  - Firestore scheduled backups or point-in-time recovery on the project;
  - Storage object versioning;
  - any export in the app.
- **Recommend the smallest step that makes the trip's data recoverable before 7 January**, and say what it costs.
  Examples: turning on Firestore point-in-time recovery or daily backups, or a one-click "export the trip" JSON for
  the Owner.
- If the step is only a project setting, tell the Product Owner where to switch it on. If it's code, propose it
  and wait for the OK.

## 3. AI cost (decision 6)

- Report the AI Gateway usage and cost so far from Netlify (per month, if available), and the current limits.
- Tell the Product Owner exactly where in the Netlify dashboard to set a monthly spending cap, and suggest a value
  based on the usage.
- Don't change billing settings yourself.

## 4. Sign-in for the family (decision 5)

- The Product Owner will invite the family in the app ("הזמנת משתמש חדש לפי אימייל"). The addresses are not in this
  prompt and must not be written into the repository.
- Confirm on Production, with the Product Owner, that one invited family account signs in, sees only the trips it
  belongs to, and can use Smart Import if it's an Editor.

## 5. Small fixes (decision 7)

- **Packing suggestions:** a `scope:'one'` card pre-selects the participant the model suggested
  (`suggestedParticipantIds[0]`), instead of "משותף". It stays editable and can still be cleared to shared. Add a
  test.
- **Bingo "מטוס":** the Product Owner is reviewing the original 16 things (`plane-1`…`plane-16`). If they change any,
  planning sends the list as an addendum. Replace the labels in place and keep the ids, so boards and photos stay
  valid. If no addendum comes, nothing changes.

## 6. Documentation (decision 7)

- Bring `docs/architecture/ARCHITECTURE_CURRENT_STATE.md` up to date with what is live: everything from `0.7.9`
  through `0.9.9`, including the game functions, the quotas, the invitations, and the rules as they stand.
  Documentation only.

## Quality gate and deployment

- Add `tests/release-1-0.mjs`: the packing pre-selection, the Bingo labels if they changed, and the rules checks you
  can run in the emulator (Owner deletes; Editor can't delete the trip or change `ownerUid` / `editorEmails`; Editor
  can still delete a single item).
- Run the full gate (`npm run check`, the full suite and the production build). Deploy to `qa` as
  **`1.0-<build-hash>`**. If the rules change, deploy them as a separate, stated step. **Don't promote it to
  Production.**
- Write the report, a QA brief and a short summary for planning in `docs/versions/V7/1.0/`.

## Report back

- Commits and the build identifier.
- The permissions results, and your proposal for erase protection, if any.
- The backup and restore findings and your recommendation, with its cost.
- The AI usage and cost, and where to set the cap.
- Every new Hebrew string, if any.
- What QA needs: the Editor account, one invited family account on Production, and the QA trip.
