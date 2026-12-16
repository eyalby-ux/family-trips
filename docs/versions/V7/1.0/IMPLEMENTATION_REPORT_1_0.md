# Implementation report — Release 1.0 (fixes and data protection)

Branch `version/V7`. **Not pushed. Not promoted.** Site and functions on `qa` only. **One rules change, deployed as its own step (below): the `invitations` read rule, published to the shared Firebase project at the Product Owner's decision on 2026-12-16.** `storage.rules` unchanged.

## Commits and build
- `0f0189b` docs only (kickoff, Bingo addendum, scope, delivery plan V230), before any code.
- `73ef86d` code: version `1.0`, Bingo labels, packing reference hardening, `tests/release-1-0.mjs`, older version pins widened.
- `1c50545` docs: this report, the QA brief, the planning summary, the live-check script, architecture document V17.
- `e600750` code: plain "1.0" label and the narrowed `invitations` rule (in `firestore.rules`, published separately — see section 1).
- QA build id: **`1.0-e6007504`** — https://qa--familytripz.netlify.app. `verify-site.mjs`: 11 of 11 files identical to the local `dist`; the three functions answer 401 unsigned. Full gate `npm run check` (syntax, every test, build): green before this build. The `game-content` function changed earlier (`resolvePersonRef`) and was deployed with the site.
- **Label:** the Product Owner chose plain **"1.0"**: the page title, the meta description and the "אודות" row now read `1.0` (no "Beta"). `appVersionLabel()` still shows "Beta x" for a title that carries it, and "Beta" for none, so older builds behave as before. Four older tests that pinned the "Beta" literal were updated deliberately; one new test pins the new behaviour. Checked live on qa: tab title "Family Trips · 1.0", "אודות" = `1.0`.

## 1. Permissions (kickoff §1)
**Method.** There is no Firestore emulator here (it needs Java; installing one was not possible in this environment), and the Editor's own token needs the Editor to sign in. So: (a) the **published** rules were read in the Firebase console and compared with the repository: identical (comments aside), last published 2026-09-28 (that is `0.7.9.1`); (b) the console's **Rules Playground** (it evaluates the published rules against the real documents, changing nothing) was run for QA Test Trip; (c) the rule lines are pinned as text in `tests/release-1-0.mjs`; (d) the live check with the Editor's real token: `EDITOR_RULES_LIVE_CHECK.js` (it takes the signed-in user's token through `window.__ft`, which exists on qa only); status in the table below and in the QA brief, check 1.

| Question | Result |
|---|---|
| Editor deletes the **trip document** (QA Test Trip, Editor = the QA Editor's email) | **Denied** (Playground) |
| Editor deletes **one task** of that trip | **Allowed** (Playground) |
| Owner deletes the trip (control, simulated only) | Allowed (Playground) |
| Editor changes `ownerUid` / `editorEmails` | Denied by the rule text (`allow update … ownerUid == resource.ownerUid && (editorEmails unchanged \|\| isOwner)`); **not run in the Playground** (it needs a request body) — covered by the live script |
| Rule text vs. repository (before 1.0's one change) | identical |
| **Live, the Editor's own token, throwaway trip `QA rules check (delete me)`** | see the QA brief, check 1: **pending the Editor's sign-in** |

**The app side:** `isTripOwner()` blocks both erase and delete in `resetCurrentTrip()` and the Settings buttons for anyone but the Owner (`0.9.3.1`); nothing changed.

**Proposal for erasing the trip's data (report only, nothing built):** I found **no rule that protects the erase without also blocking an Editor's normal deletes.** The erase is a batch of ordinary deletes of the trip's items; a rule sees one delete at a time and cannot count them. A marker the Owner writes first ("erase unlocked") would only stop an Editor who does not know to write it, not a person deleting items one by one, and it would need the app to write the marker before every erase (a new moving part for a family of Editors, not strangers). The only real alternative is to move the erase into a Netlify function that checks the Owner (like `admin-delete-account`) **and** remove Editor delete on the trip's subcollections, which breaks an Editor deleting a task. **Recommendation: build nothing; keep the app-level block and make the data recoverable (next section).**

**A finding in the rules — fixed and published on the Product Owner's decision.** `match /invitations/{email} { allow read: if request.auth != null; }` let **any signed-in Google account read every invitation document (the family's email addresses)**. Now:
```
allow get:   if request.auth != null && (request.auth.token.email.lower() == email || isInvited());
allow list:  if isAdmin();
allow write: if isAdmin();
```
A caller reads their own invitation (the sign-in check and the three functions do exactly that, also for an account that was never invited); an actively invited caller reads one invitation by address (the Owner's "add an Editor" check); only an admin lists the collection (the admin screen). **How it was verified, in this order:** (1) text pins in `tests/release-1-0.mjs` and the updated `tests/v7-5-sharing-admin.mjs`; the app's only reads were checked in the source (one `getDocs` of the collection in the admin screen, `getDoc` by address elsewhere, the functions read one document with the caller's own token); (2) the **draft** rules were run in the Rules Playground *before* publishing: a signed-in stranger reading someone else's invitation **denied**; the same stranger reading their own (non-existent) invitation **allowed**; the QA Editor (actively invited, not admin) reading another invitation **allowed**; (3) **published** (Firebase console, 2026-12-16; "can take up to a minute to propagate"); (4) live on qa afterwards as the Owner: the app loads the trip, the admin screen lists all six invitations, and adding the QA Editor to a trip worked (that is the `getInvitation` read). The `list`-as-non-admin case cannot be simulated in the Playground (it offers get/create/update/delete only); it is pinned as text (`allow list: if isAdmin()`). **Qa and Production share this Firestore project, so the rule is live for both.** Rollback: re-publish the previous rule from the Firebase console's rules history, or `git show 1c50545:firestore.rules`.

## 2. Backup and restore (kickoff §2)
What exists today (read in the Google Cloud / Firebase consoles, 2026-12-16):
- **Firestore point-in-time recovery: Disabled. Scheduled backups: Disabled. No backups exist.**
- **Cloud Storage** (`family-trips-9aef4.firebasestorage.app`, us-east1): protection column "Soft Delete" (Google's default 7-day soft delete); no object versioning, no retention.
- **In the app:** no export of a trip (the old QR/JSON paths were removed in `0.8`). A trip's data lives only in Firestore, plus each person's offline cache.

So **today a mistaken erase, or a bad bug, cannot be undone** (except a deleted Storage file for up to about 7 days).

**Done on the Product Owner's decision, 2026-12-16 (a project setting, no code): Firestore *point-in-time recovery* is ON (7-day window; the console showed an earliest version time of 12:44 the same day) and a *daily scheduled backup* is ON, kept 7 days (the console default was 98 days; I set 7 to keep the cost down — it is one field to change).** First snapshot appears after the first daily run; the Backups list was empty at the time of writing. Original reasoning: PITR lets the database be read as it was at any minute in the last 7 days and restored into a new database; the daily backup covers a failure of PITR itself. **Where it is:** Google Cloud console → project `family-trips` → Firestore → database `(default)` → **Disaster Recovery** → Settings → Edit. **Cost:** both are billed by stored data; for a database of a few megabytes (a handful of trips) this is well under a dollar a month (PITR retains a week of changes; the daily backup is one copy). The project is already on the Blaze plan, which both need. A restore writes into a **new** database (billed by size), after which the app would have to be pointed at it (or the data copied back), so a restore is a developer task, not a button.
Optional, later: a one-click "export the trip" JSON for the Owner (code; I would propose it only after the Product Owner decides it is wanted — it also protects against a lost account).

## 3. AI usage and cost (kickoff §3)
- **From Netlify (7 days is all the plan keeps; function counts, project `familytripz`):** `game-content` 214 calls (176 answered 200, 7 turned away 429 by the daily limit, 30 unsigned 401, 1 400), `smart-import` 32 (2 answered, 30 unsigned 401). Netlify's API does not expose AI Gateway credits/dollars; the Usage page needs a signed-in dashboard session (the browser pane is not signed in to Netlify), so **the dollar figure on Netlify's own bill was not read**.
- **From the app's own audit log** (one record per AI call, with an estimated cost from tokens; 672 records, 2026-08-16 → 2026-12-16, sampled 84 evenly across them): **about $0.0024 per completed call on average** (Smart Import PDF ≈ $0.0044, image ≈ $0.0030, packing ≈ $0.0015–0.0017, Trivia ≈ $0.0026, 21 שאלות steps ≈ $0.0002, the dearest single call ≈ $0.011). That puts **everything since August at roughly $1.6** (672 × $0.0024; an estimate from a sample, not an invoice). Distinct accounts in the log: 2.
- **The real ceiling** is the app's own quota: **10 AI calls per account per day** (shared by Smart Import and all generators), plus 21 שאלות' per-trip allowance. At the dearest call price ($0.011) one account can cost at most about $0.11 a day; **five family accounts using all 10 every day of a month is at most about $16, and realistically under $5.**
- **Where to set a cap, honestly:** Netlify → Team **Eyal** (team settings) → **AI enablement** → *AI usage limits* → Configure → "Enforce credit limit". **But** Netlify's current documentation says that on a non-Enterprise plan this limit covers *Agent Runners* and **AI Gateway usage does not count toward it** (a March 2026 changelog says the opposite; the docs are newer). The team is on the **Pro** plan. So the cap may not stop this app's calls; the Netlify-side lever that does exist is the per-minute AI Gateway rate limit and the credit balance of the plan. **Suggested value if the control is present and applies: $10 a month** (about 4× the realistic use, below the $16 theoretical maximum). Please confirm in the dashboard (or with Netlify support) whether the limit covers AI Gateway for your plan; I did not change any billing setting.

## 4. Sign-in for the family (kickoff §4)
**Not run yet — it needs the Product Owner:** invite one family account in the app, then sign in with it on **Production**, check it sees only its trips, and (as an Editor) can use Smart Import (QA brief, check 5). The narrowed `invitations` rule was published first, so this check also proves that a freshly invited account can still sign in under it. Nothing about the addresses was written to the repository (the QA Editor's address was already in earlier QA documents).

## 5. Small fixes (kickoff §5)
- **Packing, a "one" card.** The pre-selection **already worked in the code** I shipped in `0.9.9` (`cardsFromSuggestions` selects the first valid `suggestedParticipantIds` person, and the dropdown renders it `selected`); I re-checked it live today with a real model batch: a "אוזניות מגן לילדים" card came back with `p5` and showed **עפרי selected**. The `0.9.9` QA note that it "shows משותף" comes from a screenshot taken *after* the Product Owner set the dropdown to "משותף" for check 4, so it is most likely not a bug. What I did find is one real way it can still fall back: if the model writes the reference loosely ("P5", "5", or the person's name) the server dropped it and the card showed "משותף". **Fixed:** the server now accepts those spellings (`resolvePersonRef`; a first name is accepted only when it is unique). Tests: a "one" card is pre-selected and shows the person; it can be cleared to "משותף" and set to someone else; loose references resolve; unknown or ambiguous ones stay empty.
- **Bingo "מטוס":** `plane-7` → "סלפי מצחיק עם נוסע לא מהמשפחה שהסכים", `plane-8` → "כפיל שלי", `plane-14` → "שלט השירותים פנוי/תפוס". Ids unchanged (`plane-1`…`plane-48`, same order, 48 unique labels); the other 45 are as they were. A board stores spot ids and photos are stored under the id, so an existing board shows the new label and keeps its photo (pinned in the test). The `0.9.3` test that forbade any "person" word in a plane label got one deliberate exception for `plane-7`, as the addendum says.

## 6. Documentation (kickoff §6)
`docs/architecture/ARCHITECTURE_CURRENT_STATE.md` is now **V17**: a new section "The system as it is live: Alpha 0.7.9 through Beta 0.9.9" (shape of the app, data model, invitations and rules as they stand, the three functions and the AI, quotas and audit, what each release added, what is deliberately not in place) plus the status line and change-history row. Documentation only; no earlier rule changed.

## Tests (`tests/release-1-0.mjs`, 11 tests, registered in `package.json`)
Packing pre-selection (3), Bingo labels and ids (2), rules as text (4: trip delete Owner-only and update guards; subcollection access for Editors; Storage; invitations incl. the narrowed read and the app's/functions' reads), the label (plain 1.0; Beta kept where a title carries it), version. **Not in it:** emulator checks (no Java here). Other tests edited only to widen version patterns to `1.0`, to keep the three package/Bingo pins honest, and one deliberate pin update in `beta-0-9-3.mjs`.

## Every new Hebrew string
The three Bingo labels above. Nothing else. (The label change removes the word "Beta" from the version row; it adds no new string.)

## What QA needs
See `QA_BRIEF_1_0.md`: the Editor account, one invited family account on Production, QA Test Trip. The throwaway trip for the live rules check already exists (`QA rules check (delete me)`, Owner = the Product Owner, shared with the QA Editor); the Owner deletes it afterwards.
