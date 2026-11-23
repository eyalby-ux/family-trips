# Beta 0.9.4 ניחוש הרגעים — summary for the Planning Agent

**Status: shipped.** Beta `0.9.4` (build `0.9.4-5b5524bd`) is on **Production** since 2026-11-23T17:17Z (deploy `6b047500b37cd131676841e7`), on the Product Owner's explicit instruction after three independent QA rounds on real phones. Previous Production: `0.9.3.3-5cf52fda` (deploy `6aef59b5582b8598b406daf1`, rollback command in `production-promotion-backup-20261123-191536/ROLLBACK_RECORD.md`). Scope source: kickoff + scope `V23` + mockup `v2`. Full detail: `IMPLEMENTATION_REPORT_V1.md`; QA logs: `QA_RESULTS_0_9_4_ROUND1/2/3.md`, `PO_DECISIONS_0_9_4.md`.

## What the game is, as shipped
A new built-in game, **ניחוש הרגעים**, for 4 or more people, no equipment, **no AI and no daily quota**:
- **Setup sub-page** (the shared per-game participants page, extended): participants, sentences per participant (3/5/8/10, default 5), turn length (30/60/90/120 s, default 60), team split random or manual ("אני אבחר": a א / ב pair of buttons per participant, and a swipe on the row picks the team, right = א, left = ב).
- **Writing stage:** phone passed around; "מי מחזיק/ה בטלפון?" picker with each person's own n/m count; one sentence at a time, 2 to 10 words, live counter; review and inline edit of your own sentences; nobody sees anybody else's. Editing is frozen once play starts. Resumable after closing the app.
- **Play:** two rounds over the same pool (round 1 describe without the words; round 2 one word only), cumulative score, per-team describer cycles, countdown (red in the last 10 s), נכון! / דילוג / הסרת המשפט / סיום הסיבוב, timeout passes the turn. **Sound and vibration at 0:00 only.**
- **End:** winner animation naming the team plus a fanfare (winner only); a tie reads "ניצחון משותף!" on both the animation and the end screen.
- **History:** "משחקים קודמים (N)" with date, winner and score; a detail page (result, teams) with **"לשחק שוב עם המשפטים האלה"** (same sentences, same players who still exist, straight to the turn-start screen) and a separate **"צפייה במשפטים"** page, so replaying does not reveal the sentences.

## Decisions of the ten open points (kickoff §8), all built as proposed unless noted
Minimum 4 players; defaults 5 sentences / 60 s; random first team; describer order carries into round 2; "play again" always fresh in the original sense, **extended by the PO (P94-P2) with an explicit "play again with the same sentences" from history**; Hebrew copy = the mockup's, **revised by the PO in QA rounds** (P94-P7 two round lines, P94-P8 turn-start text); icon **not picked** (generic game icon); editing frozen at session start; no cross-participant hints beyond each person's own count; offline confirmed.

## Changes requested by the PO during QA (all built, all passed)
| Id | Change |
|---|---|
| P94-P1 | Sound and vibration at time-up, nothing before. |
| P94-P2 | View a finished game's sentences (own page, not on the first page) and play it again with the same sentences. |
| P94-P3 | Countdown red from 0:10. |
| P94-P4 | Manual teams: swipe right = א, left = ב (the two buttons stay; the first one-badge attempt was rejected by the PO). |
| P94-P5 | Celebration fanfare for a winner, none on a tie. |
| P94-P6 | Tie headline "ניצחון משותף!". |
| P94-P7 / P8 | Description round lines and turn-start text. The play-screen chips were left as they are ("its OK", PO). |
| P94-F5 | Writing counter "משפט 2 מתוך 5" (it showed in the wrong order). |

## Deviations from the planning documents
- **Data shape:** `activeSession` exists from the start of the **writing** stage (`stage:'writing'` then `'playing'`), not only after Stage 2, so sentences survive closing the app. The session snapshots its own settings; the game also holds `manualTeams`. `sessions` (history) is as specified.
- **Timeout / skip:** a sentence on screen at timeout, and a skipped one, are reinserted at a random place (never to the front) so the other team does not get it at once.
- **Round end:** a round's end also ends the turn; the next turn goes to the other team.
- **Instructions text:** a trip holding the first-draft description is updated on load by an exact-match backfill (the only backfill for this game; no fields are added).
- **History records** hold `teamA` / `teamB` as `ids` only and the full sentences (the sentences page and replay read them).

## What QA verified on real phones (rounds 1 to 3)
Writing and keyboard behaviour; several phones writing at the same time (counts converge, same person on two phones, total = participants × quota); offline turn, reload offline and resume, sync to a second device after reconnect; "סיום הסיבוב" in both rounds; a tie; closing the app mid-turn; frozen editing; regression of the shared sub-pages (Trivia, Bingo, Pantomime) and the Bingo 3 × 3 picker; the screen lock of about 20 s; no sideways scroll; the animation twice; vibration and beep on a Samsung with the installed app; the red timer; the fanfare and tie behaviour; the swipe with real touch. Describer rotation is an automated test (80 mixed turns, 4 to 10 players).

## Open, limits and known items
- **Vibration and beep in a browser without the app installed:** not tested (the PO said no need). iPhone Safari has no vibration API (the beep still plays).
- **Turn timer is not saved** across closing the app: reopening mid-turn lands on that turn's start screen (by design, documented to QA).
- **Icon** is the generic game icon (open point 7 never decided).
- **Writing counter** was only checked for its order ("משפט 1 מתוך 3"); later counts are pinned by a test.
- **Closed by the PO as not relevant:** the duration row appearing as "30–20 דקות" (the right-to-left display of "20–30 דקות").
- **Firestore rules** were not changed in this version (they cannot enforce the Owner-only erase of 0.9.3.1; that app-gate-only decision stands).
- **QA Test Trip** holds a ready-to-play game and several finished ones; no cleanup done.

## Housekeeping the planning side should know
- **Production promotion record:** `production-promotion-backup-20261123-191536/` (snapshot of the old Production index, `ROLLBACK_RECORD.md`, verified: `build-version` fresh fetch, 11 of 11 files byte-identical, the three functions answer an unsigned POST with 401). No real trip was opened on Production.
- **Local repo:** about 22 commits on `version/V7` are **not yet pushed** (`git push origin version/V7` from the Product Owner's machine). Stale empty `.git/HEAD.lock` / `index.lock` files keep appearing (left by sandbox git runs); they blocked commits several times and were removed only with the Product Owner's approval. One was moved aside by the QA agent without checking for a running git process (the repo was checked afterwards: `git fsck` clean, no git process, history intact). Worth a rule: no QA or planning agent runs git in this checkout.
- **Tests:** `tests/beta-0-9-4.mjs` has 16 tests; the full gate (`npm run check`) was green on the promoted build.

## For the roadmap
0.9.4 can be marked done and live. Nothing from it is blocking the next kickoff. If wanted, candidate follow-ups from this version (none requested): a per-game icon, a saved timer so a mid-turn close can resume the countdown, and a decision on the play-screen chips matching the new description lines.
