# Planning summary — Release 1.0 (for the planning assistant)

**State:** built, full gate green, on `qa` as `1.0-73ef86d3` (commits `0f0189b` docs, `73ef86d` code, then one docs commit). Not pushed, not promoted. Rules unchanged, so no rules deploy.

**Done:** Bingo "מטוס" `plane-7/8/14` relabelled (ids kept); packing "one" card — the pre-selection already worked (verified live with a real batch); the only gap was a loosely written reference from the model, now accepted; architecture document brought to V17; `tests/release-1-0.mjs` (10 tests).

**Permissions:** published Firestore rules = repository. Rules Playground on the published rules: Editor deleting the trip = **denied**; Editor deleting one task = **allowed**; Owner deleting the trip = allowed. Editor changing `ownerUid`/`editorEmails`: denied by the rule text, live check with the Editor's own token is ready (`EDITOR_RULES_LIVE_CHECK.js`) but needs the Editor to sign in. **Erase protection: no rule can separate "erase all" from single deletes; recommend building nothing and relying on backups.**

**New finding:** any signed-in Google account can read the `invitations` collection (the family's emails). Fix is small but needs a qa test; the Product Owner decides.

**Backups:** none today. Firestore PITR **disabled**, scheduled backups **disabled**, Storage has only the default 7-day soft delete, no in-app export. **Recommend (a setting, no code): enable PITR + one daily backup kept 7 days** in Google Cloud → Firestore → Disaster Recovery; well under $1/month at this size.

**AI cost:** audit log estimate ≈ $0.0024 per call; ≈ $1.6 since August (sampled estimate). The real ceiling is the 10 calls/account/day quota: ≤ about $16/month for five accounts, realistically < $5. **Netlify's own spending cap (Team settings → AI enablement → AI usage limits) probably does not cover AI Gateway on the Pro plan** (docs conflict with a changelog); suggest $10/month if it applies; the Product Owner should confirm in the dashboard. Netlify's dollar figure was not readable from here.

**Needs the Product Owner:** (1) decide on the three proposals above; (2) invite one family account and sign in on Production (kickoff §4); (3) have the Editor sign in once for the live rules check; (4) say if "Beta 1.0" in the title should become plain "1.0".
