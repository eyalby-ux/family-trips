# Planning summary — Release 1.0 (for the planning assistant)

**State:** built, full gate green, on `qa` as `1.0-a0e1432d` (commits `0f0189b`, `73ef86d`, `1c50545`, `e600750` and later docs; last code commit `a0e1432`). Not pushed, not promoted. **One rules change, published to the shared Firebase project at the Product Owner's decision** (the `invitations` read rule); label now plain "1.0"; backups switched on.

**Also fixed (found by the Product Owner on Production): Settings did nothing when trips exist but none is selected** — now shows the trip list.

**Done:** Bingo "מטוס" `plane-7/8/14` relabelled (ids kept); packing "one" card — the pre-selection already worked (verified live with a real batch); the only gap was a loosely written reference from the model, now accepted; architecture document brought to V17; `tests/release-1-0.mjs` (10 tests).

**Permissions:** published Firestore rules = repository. Rules Playground on the published rules: Editor deleting the trip = **denied**; Editor deleting one task = **allowed**; Owner deleting the trip = allowed. **Live check with the Editor's own token (run 2026-12-16): delete trip 403, change `ownerUid` 403, change `editorEmails` 403, ordinary field 200, create one item 200, delete that one item 200 — all as expected.** **Erase protection: no rule can separate "erase all" from single deletes; recommend building nothing and relying on backups.**

**Invitations finding — fixed and published:** any signed-in Google account could read the whole `invitations` collection (the family's emails). Now a caller reads their own, an actively invited caller one by address, only an admin lists. Draft rules were simulated first (stranger denied, own allowed, invited Editor allowed); live on qa afterwards: app loads, admin list loads, adding an Editor works.

**Backups — switched on 2026-12-16** (was: none). Firestore point-in-time recovery ON (7 days) + a daily backup kept 7 days (Google Cloud → Firestore → Disaster Recovery); well under $1/month at this size. Storage still has only the default 7-day soft delete; no in-app export (not built). A restore goes to a new database and is a developer task.

**AI cost:** audit log estimate ≈ $0.0024 per call; ≈ $1.6 since August (sampled estimate). The real ceiling is the 10 calls/account/day quota: ≤ about $16/month for five accounts, realistically < $5. **Netlify's own spending cap (Team settings → AI enablement → AI usage limits) probably does not cover AI Gateway on the Pro plan** (docs conflict with a changelog); suggest $10/month if it applies; the Product Owner should confirm in the dashboard. Netlify's dollar figure was not readable from here.

**Needs the Product Owner:** (1) ~~Netlify AI cap~~ — checked in the dashboard: it covers Agent Runners only, AI Gateway keeps working, so it was left off; the app's own 10-calls/account/day quota is the ceiling (optionally lower `FAMILYTRIPS_SMART_IMPORT_DAILY_QUOTA`); (2) DONE 2026-12-16: an invited family account signed in on Production and saw only its own trips Smart Import as an Editor on Production after the promotion: pass; the uninvited-account check was not run (open for later); (3) delete the throwaway trip `QA rules check (delete me)` (the live rules check is done).
