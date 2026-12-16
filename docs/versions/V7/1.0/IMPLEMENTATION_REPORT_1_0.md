# Implementation report — Release 1.0 (fixes and data protection)

Branch `version/V7`. **Not pushed. Not promoted.** On `qa` only. No `firestore.rules` / `storage.rules` change (so no rules deploy).

## Commits and build
- `0f0189b` docs only (kickoff, Bingo addendum, scope, delivery plan V230), before any code.
- `73ef86d` code: version `1.0`, Bingo labels, packing reference hardening, `tests/release-1-0.mjs`, older version pins widened.
- This report, the QA brief, the live-check script and the architecture update are one later documentation commit.
- QA build id: **`1.0-73ef86d3`** — https://qa--familytripz.netlify.app. `verify-site.mjs`: 11 of 11 files identical to the local `dist`; the three functions answer 401 unsigned. Full gate `npm run check` (syntax, every test, build): green. The `game-content` function was deployed with the site (it changed: `resolvePersonRef`).
- The page title and the "אודות" label read **"Beta 1.0"**: the label's `Beta` prefix comes from `index.html` and `app-version.js` and was left alone (older tests pin it). If a plain "1.0" is wanted that is a small separate change — say so.

## 1. Permissions (kickoff §1)
**Method.** There is no Firestore emulator here (it needs Java; installing one was not possible in this environment), and the Editor's own token needs the Editor to sign in. So: (a) the **published** rules were read in the Firebase console and compared with the repository: identical (comments aside), last published 2026-09-28 (that is `0.7.9.1`); (b) the console's **Rules Playground** (it evaluates the published rules against the real documents, changing nothing) was run for QA Test Trip; (c) the rule lines are pinned as text in `tests/release-1-0.mjs`; (d) the live check with the Editor's real token is **ready but not yet run** (needs the Editor to sign in): `EDITOR_RULES_LIVE_CHECK.js`, step 1 of the QA brief.

| Question | Result |
|---|---|
| Editor deletes the **trip document** (QA Test Trip, Editor = the QA Editor's email) | **Denied** (Playground) |
| Editor deletes **one task** of that trip | **Allowed** (Playground) |
| Owner deletes the trip (control, simulated only) | Allowed (Playground) |
| Editor changes `ownerUid` / `editorEmails` | Denied by the rule text (`allow update … ownerUid == resource.ownerUid && (editorEmails unchanged \|\| isOwner)`); **not run in the Playground** (it needs a request body) — covered by the live script |
| Rule text vs. repository | identical |

**The app side:** `isTripOwner()` blocks both erase and delete in `resetCurrentTrip()` and the Settings buttons for anyone but the Owner (`0.9.3.1`); nothing changed.

**Proposal for erasing the trip's data (report only, nothing built):** I found **no rule that protects the erase without also blocking an Editor's normal deletes.** The erase is a batch of ordinary deletes of the trip's items; a rule sees one delete at a time and cannot count them. A marker the Owner writes first ("erase unlocked") would only stop an Editor who does not know to write it, not a person deleting items one by one, and it would need the app to write the marker before every erase (a new moving part for a family of Editors, not strangers). The only real alternative is to move the erase into a Netlify function that checks the Owner (like `admin-delete-account`) **and** remove Editor delete on the trip's subcollections, which breaks an Editor deleting a task. **Recommendation: build nothing; keep the app-level block and make the data recoverable (next section).**

**A finding in the rules, not fixed:** `match /invitations/{email} { allow read: if request.auth != null; }` lets **any signed-in Google account read every invitation document (the family's email addresses)**, not only invited ones. The Playground/rule text confirm it. Smallest fix if wanted: `allow get: if request.auth.token.email == email || isAdmin(); allow list: if isAdmin();` — but the app's sign-in screen and the admin screen both read this collection, so it needs a short test on qa before anything is deployed. Not built; your call.

## 2. Backup and restore (kickoff §2)
What exists today (read in the Google Cloud / Firebase consoles, 2026-12-16):
- **Firestore point-in-time recovery: Disabled. Scheduled backups: Disabled. No backups exist.**
- **Cloud Storage** (`family-trips-9aef4.firebasestorage.app`, us-east1): protection column "Soft Delete" (Google's default 7-day soft delete); no object versioning, no retention.
- **In the app:** no export of a trip (the old QR/JSON paths were removed in `0.8`). A trip's data lives only in Firestore, plus each person's offline cache.

So **today a mistaken erase, or a bad bug, cannot be undone** (except a deleted Storage file for up to about 7 days).

**Recommended smallest step (a project setting, no code): turn on Firestore *point-in-time recovery* now, and add one *daily scheduled backup* kept 7 days.** PITR lets the database be read as it was at any minute in the last 7 days and restored into a new database; the daily backup covers a failure of PITR itself. **Where:** Google Cloud console → project `family-trips` → Firestore → database `(default)` → **Disaster Recovery** → *Settings → Edit*: enable "Point-in-time recovery"; then *Scheduled backups → Create schedule* (daily, retention 7 days). **Cost:** both are billed by stored data; for a database of a few megabytes (a handful of trips) this is well under a dollar a month (PITR retains a week of changes; the daily backup is one copy). The project is already on the Blaze plan, which both need. A restore writes into a **new** database (billed by size), after which the app would have to be pointed at it (or the data copied back), so a restore is a developer task, not a button.
Optional, later: a one-click "export the trip" JSON for the Owner (code; I would propose it only after the Product Owner decides it is wanted — it also protects against a lost account).

## 3. AI usage and cost (kickoff §3)
- **From Netlify (7 days is all the plan keeps; function counts, project `familytripz`):** `game-content` 214 calls (176 answered 200, 7 turned away 429 by the daily limit, 30 unsigned 401, 1 400), `smart-import` 32 (2 answered, 30 unsigned 401). Netlify's API does not expose AI Gateway credits/dollars; the Usage page needs a signed-in dashboard session (the browser pane is not signed in to Netlify), so **the dollar figure on Netlify's own bill was not read**.
- **From the app's own audit log** (one record per AI call, with an estimated cost from tokens; 672 records, 2026-08-16 → 2026-12-16, sampled 84 evenly across them): **about $0.0024 per completed call on average** (Smart Import PDF ≈ $0.0044, image ≈ $0.0030, packing ≈ $0.0015–0.0017, Trivia ≈ $0.0026, 21 שאלות steps ≈ $0.0002, the dearest single call ≈ $0.011). That puts **everything since August at roughly $1.6** (672 × $0.0024; an estimate from a sample, not an invoice). Distinct accounts in the log: 2.
- **The real ceiling** is the app's own quota: **10 AI calls per account per day** (shared by Smart Import and all generators), plus 21 שאלות' per-trip allowance. At the dearest call price ($0.011) one account can cost at most about $0.11 a day; **five family accounts using all 10 every day of a month is at most about $16, and realistically under $5.**
- **Where to set a cap, honestly:** Netlify → Team **Eyal** (team settings) → **AI enablement** → *AI usage limits* → Configure → "Enforce credit limit". **But** Netlify's current documentation says that on a non-Enterprise plan this limit covers *Agent Runners* and **AI Gateway usage does not count toward it** (a March 2026 changelog says the opposite; the docs are newer). The team is on the **Pro** plan. So the cap may not stop this app's calls; the Netlify-side lever that does exist is the per-minute AI Gateway rate limit and the credit balance of the plan. **Suggested value if the control is present and applies: $10 a month** (about 4× the realistic use, below the $16 theoretical maximum). Please confirm in the dashboard (or with Netlify support) whether the limit covers AI Gateway for your plan; I did not change any billing setting.

## 4. Sign-in for the family (kickoff §4)
Not run yet — it needs the Product Owner: invite one family account in the app, then sign in with it on **Production**, check it sees only its trips, and (as an Editor) can use Smart Import (QA brief, check 5). Nothing about the addresses was written to the repository (the QA Editor's address was already in earlier QA documents).

## 5. Small fixes (kickoff §5)
- **Packing, a "one" card.** The pre-selection **already worked in the code** I shipped in `0.9.9` (`cardsFromSuggestions` selects the first valid `suggestedParticipantIds` person, and the dropdown renders it `selected`); I re-checked it live today with a real model batch: a "אוזניות מגן לילדים" card came back with `p5` and showed **עפרי selected**. The `0.9.9` QA note that it "shows משותף" comes from a screenshot taken *after* the Product Owner set the dropdown to "משותף" for check 4, so it is most likely not a bug. What I did find is one real way it can still fall back: if the model writes the reference loosely ("P5", "5", or the person's name) the server dropped it and the card showed "משותף". **Fixed:** the server now accepts those spellings (`resolvePersonRef`; a first name is accepted only when it is unique). Tests: a "one" card is pre-selected and shows the person; it can be cleared to "משותף" and set to someone else; loose references resolve; unknown or ambiguous ones stay empty.
- **Bingo "מטוס":** `plane-7` → "סלפי מצחיק עם נוסע לא מהמשפחה שהסכים", `plane-8` → "כפיל שלי", `plane-14` → "שלט השירותים פנוי/תפוס". Ids unchanged (`plane-1`…`plane-48`, same order, 48 unique labels); the other 45 are as they were. A board stores spot ids and photos are stored under the id, so an existing board shows the new label and keeps its photo (pinned in the test). The `0.9.3` test that forbade any "person" word in a plane label got one deliberate exception for `plane-7`, as the addendum says.

## 6. Documentation (kickoff §6)
`docs/architecture/ARCHITECTURE_CURRENT_STATE.md` is now **V17**: a new section "The system as it is live: Alpha 0.7.9 through Beta 0.9.9" (shape of the app, data model, invitations and rules as they stand, the three functions and the AI, quotas and audit, what each release added, what is deliberately not in place) plus the status line and change-history row. Documentation only; no earlier rule changed.

## Tests (`tests/release-1-0.mjs`, 10 tests, registered in `package.json`)
Packing pre-selection (3), Bingo labels and ids (2), rules as text (4: trip delete Owner-only and update guards; subcollection access for Editors; Storage; invitations), version. **Not in it:** emulator checks (no Java here). Other tests edited only to widen version patterns to `1.0`, to keep the three package/Bingo pins honest, and one deliberate pin update in `beta-0-9-3.mjs`.

## Every new Hebrew string
The three Bingo labels above. Nothing else.

## What QA needs
See `QA_BRIEF_1_0.md`: the Editor account, one invited family account on Production, QA Test Trip, and a throwaway trip for the live rules check.
