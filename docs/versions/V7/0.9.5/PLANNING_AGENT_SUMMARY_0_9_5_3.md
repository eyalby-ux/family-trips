# Beta 0.9.5.3 — summary for the Planning Agent

**Status: 0.9.5.2 is on Production; 0.9.5.3 is built and on `qa` as `0.9.5.3-357b0767`, waiting for QA, not promoted.** Full gate green. Display only: no rules, schema or Smart Import change. Reports: `IMPLEMENTATION_REPORT_0_9_5_3.md`, `QA_BRIEF_0_9_5_3.md` (same folder).

## The promotion
`0.9.5.2-552260d2` is live on `familytripz.netlify.app` (deploy `6b106a466b3a735c1daabc3d`, 2026-12-02T18:58:42Z), promoted from the exact `qa` artifact **without a rebuild** (11 of 11 files byte-identical, three functions answer 401). The backup and the rollback command are in `production-promotion-backup-20261202/`. The previous Production, `0.9.4.1-3bfe2f83`, is one `restoreSiteDeploy` away. It also brought the Product Owner's UI polish to Production. The Product Owner confirmed the promotion directly in this session; the kickoff alone had not said so to me.

## What 0.9.5.3 shipped
**C15** the packing list's add button on the left. **C16** the month view is gone: the control is טיול · שבוע · יום (טיול · יום up to 7 days); the long-trip paging by month stays in the טיול view. **C17** the trip calendar's paged pages drop the blank week rows before the first day and after the last day (January starts at 10 Jan, February ends at 23 Feb), keeping any row with a trip day or a dated entry, so the weekday columns never shift. **C18** "סה״כ לפריט" shows with any linked expense. 9 new tests, six older suites updated; live-checked on the 45-day trip.

## For planning to look at
1. **The kickoff's C15 instruction did not work as written:** `align-self:flex-end` does nothing inside the packing card (a block, not a flex column). I found it live on the first `qa` deploy and fixed it (a fit-content block with an auto start margin); the report says so. Worth knowing for any later "align this button" request on the same card.
2. **The Editor test data** on the 45-day trip was reverted (the "test" expense deleted, THB back to 0.11) at the Product Owner's choice; the Editor is still shared on it. So far the Editor role has been seen for: adding an expense, changing a rate, the blocked erase and delete buttons.
3. **Nothing in 0.9.5.3 changes a string** the Product Owner has to review.

## State
- Commits since the push (`origin/version/V7` is at `d13e8cd`): `bbc96a8`, `2a0cc32`, `379ce9b`, `357b076` and this version's documents. **Unpushed** (the Product Owner pushes).
- Next: QA on `0.9.5.3`; then `0.9.5.4` (receipts C6, participant balances and marking a transfer as done) on the kickoff the planning writes after the mockup review. The "transfer" canvas the planning mentioned is not in my folder yet.
