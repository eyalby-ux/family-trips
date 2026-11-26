# Expense tracking dashboard — approved HMI

**Status: approved by the Product Owner, 2026-10-16.** Final result of a three-round iteration
(`MOCKUP_EXPENSE_DASHBOARD_OPTIONS_V1` → `V2` → `V3`, all superseded by this document). Not yet built — this
is the HMI reference the dedicated Expense Tracking scope document will point to.

**Files:**
- `MOCKUP_EXPENSE_TRACKING_DASHBOARD_V1.html` — 5 phone-width (390px) RTL frames: תחום tab closed, תחום tab
  with "לינה" expanded, משתתף tab closed, משתתף tab with "אייל" expanded, יום tab closed.
- `MOCKUP_EXPENSE_TRACKING_DASHBOARD_V1.md` — this document.

## The approved mechanism

A hero total card (home-currency total, original-currency actuals underneath — `THB 94,200 · $120 · €45`,
since expenses may be paid in the destination currency or in USD/EUR) sits above a chip switcher
(**תחום / משתתף / יום**) that picks which grouping the list below shows. Only one list is ever on screen;
switching chips swaps its contents rather than adding a second list. The list itself is one reusable
component regardless of which chip is active: a folded row per group with a proportional fill bar and a
chevron, which expands in place on tap to show every individual item or entry inside that group — each with
its own cost, rather than one aggregate line per group. This same row shape is used whether the entries
behind it come from linked items (e.g. two hotels under לינה) or from freestanding quick-add entries (e.g.
every row under אוכל today, since Restaurant has no cost field yet) — the dashboard doesn't need to
special-case either source.

Day/week is a full peer tab alongside domain and participant (not a secondary header button, as an earlier
round considered), since the chip row already exists to hold it.

**Resolved, 2026-10-16:** expanding a participant (e.g. "אייל," frame D) shows a **flat list** of every one
of their own entries across all domains, each row carrying its own domain tag (e.g. "טיסה מקומית — בנגקוק →
פוקט · טיסות · יום 4"), rather than a second level of domain sub-grouping. This avoids a three-level nesting
structure that nothing else in the app currently has, and keeps the expand/collapse interaction identical no
matter which chip is active.

## What this reference does not yet settle

Two smaller questions were flagged during iteration and are left for the scope document or build time, not
blocking this HMI approval:
- The exact contents of a row's sub-line (shown here as `nights/day · paid by · covers` under תחום, and
  `domain · day` under משתתף) once real data volume is seen.
- Sort order within an expanded group, and what happens once a group holds many small entries (e.g. a
  domain or participant with 15+ cash purchases) rather than the 2–4 shown in these mockups.

## Tokens used

`--bg #FCFAF7`, `--surface #FFFFFF`, `--ink #123F42` (header bar, selected chip, expanded-row border),
`--muted #726B66`, `--border #E7E1DA`, `--accent-soft #F9ECE7` (proportional fills — the single accent per
spec §1), `--teal-soft #E8F3F1` (the one expanded-row highlight, the only additional soft tone §1 allows
alongside the accent). Heebo font, RTL throughout, `<bdi>` around the original-currency string. No colors
outside this set.
