# Beta 0.9.6 — Round 1 follow-ups (development agent), 2026-12-12

Source: `QA_SUMMARY_FOR_DEV_0_9_6_ROUND1_V1.md` (round 1 closed by the PO). Version stays **0.9.6** (the build id changes). Nothing is pushed or promoted.

| # | QA item | What was done |
|---|---|---|
| 1 | Change: AI games limit 5 → 10 per trip per UTC day | `GAME_DAILY_LIMIT_DEFAULT=10` in `netlify/functions/_shared/twenty-one.mjs`. The env override `FAMILYTRIPS_GAME_DAILY_LIMIT` (1–20) still wins when set — **check that it is not set on the Netlify site**, or it would keep the old 5. Participant games stay uncounted; reset unchanged (UTC day, 02:00 Israel). The per-trip answer/guess ceiling `ANSWER_CALLS_PER_DAY` went 300 → 600 so ten full games with wrong guesses fit. Tests updated (10 games, the eleventh refused, 20 concurrent picks → exactly 10). |
| 2 | High: Dory (a fish) answered "כן" to legs / walking | Answer step prompt rewritten and the answer schema now has a `fact` field **before** `verdict`: the model first states, in one short sentence, what is really true of the secret for this question, then picks the verdict from it. New prompt rules: answer from real-world facts (a fish has no legs), never yes to something false of the secret, do not be led by a friendly question, and a mistaken earlier answer in the history is not to be repeated. `fact` is never sent to the client (the server returns `{verdict}` only). Answer `maxTokens` 200 → 300 for the extra sentence. |
| 3 | Low: Noa Kirel "married to a famous person?" → "לא" | Same prompt: for a real person, answer only from facts it is sure of; for personal and changeable details (marriage, partner, children, age, home, current job) answer **unknown** instead of guessing "no". A model's knowledge can still be wrong, so this reduces the wrong "לא" to "לא ידוע"; it cannot guarantee a correct "כן". |
| 4 | Medium: question list jumps to the top after submit | Cause found by reproducing on `qa` (390 px, AI answers stubbed in the pane): the list is rebuilt by every `render()`, and only some renders were followed by `tqAfterRender`; a later render (the sync echo after `save()`) reset it to the top once the list overflowed (from the 8th question). `render()` now remembers the list's position before the rebuild and afterwards keeps the **newest question in view**, unless the reader had scrolled up on purpose. |
| 5 | Check: expenses ₪9,802.5 total vs categories ₪9,802.4 | Confirmed **display rounding, not a calculation error**: each category is shown to one decimal separately (rule since 0.9.5.2 C13: "rounding is for display only, sums are taken over the exact amounts"), so rounded parts can differ from the rounded total by 0.1. A test now documents it (exact sums agree; shown gap ≤ 0.1 per category). Not changed; say if you want the categories forced to add up. |
| 6 | Request: QA test activities with ticket, link, location | Done on the QA trip (data only, via the app): trip dates moved to **10 Dec 2026 – 23 Feb 2027** so today is inside it, and three activities **today (12 Dec 2026)**: 10:30 Grand Palace, 19:30 Chao Phraya dinner cruise, 21:00 Muay Thai at Rajadamnern — each with a location, a website, all four participants and a confirmed test ticket (generated PNG, 4/4). Each activity's notes say "QA TEST — not a real booking"; the titles and websites are real-looking, the ticket images are generated test files. QA may change the trip but asks first. |

## Verification
- Full gate (`npm run check`): green; `tests/beta-0-9-6.mjs` now 34 tests (3 new).
- Item 4 reproduced on the previous qa build before the fix (list `scrollTop` stayed 0 from the 8th question), then re-checked on qa build `0.9.6-61a6d04b` (375 px, same stub): from the 8th question the list sits at its bottom after every answer (`scrollTop` 16/16, 61/61 … 194/194).

## For QA's next round
- Retest the limit at **10** (item 9): ten AI games, the eleventh refuses with "נגמרו המשחקים להיום — נסו מחר". The UTC-day counter is per trip; the developer's earlier verification games count for today.
- Re-ask the Dory case in "חיות ים" (legs, walking) and the Noa Kirel marriage question.
- A small risk to watch: the extra `fact` sentence adds a little latency to each answer.

## Deploy
- qa: `0.9.6-61a6d04b` (commit `61a6d04`), 11/11 files identical; game-content / smart-import / admin-delete-account answer 401 unsigned. Not promoted, not pushed. No `FAMILY TRIPS GAME LIMIT` env override is set on the site (checked), so the default 10 applies.
- QA data left by this check: the 45-day trip has an in-progress "חיות" game with a stubbed secret (no server allowance used, no record written); abandon it from the 21 שאלות page.

# Round 2 (QA summary V2, 2026-12-12) — build `0.9.6-dbbed853` on qa

Source: `QA_SUMMARY_FOR_DEV_0_9_6_ROUND1_V2.md`. Passed on `61a6d04b`: Dory, list stays on the newest question, limit 10, Today activities, expenses rounding (closed). Not pushed, not promoted.

| QA item | What was done |
|---|---|
| Medium: Poliker "בחיים → לא" vs "חי היום → כן"; "שחקן כדורגל → כן" | **Not reproducible.** On `61a6d04b` I played the same secret live 21 times in the pane (real model, secret picked by a stub so no game was used): every answer was correct and consistent. The QA failure may depend on the history of that game or on the model's variance, so this is a hardening, not a proven fix: (1) the answer step now runs at **medium reasoning** (answers only, `maxTokens` 300 → 800, `effort` per step in `STEPS`); (2) new prompt rules: questions that mean the same thing get the same answer; a profession or role is yes only when the secret really has it ("a singer is not a footballer"). Typical answer time on qa afterwards: 1.3–3.8 s. |
| Low: Noa Kirel "married to a famous person" → "לא" (QA did not retest) | The first rule was not enough: after the medium-effort build the model still answered "לא" (confidently out of date). The rule is now stricter: for marriage, partner, children, age, home and current job of a real person, **yes only for something long established, otherwise unknown, never no**. Live on qa: "נשואה?" / "נשואה לאדם מפורסם?" / "יש ילדים?" → לא ידוע; profession and nationality still answered. Trade-off: these questions can no longer be answered "no" for real people. |
| Test items in advance, marked | The three test activities on the 45-day trip carry the notes "QA TEST — not a real booking". More can be added on request. |
| Pane's "יצירת פריט" did not submit | Not reproduced: I created three activities in the same pane with the same button (a real click on the form's submit, with a title entered). Likely a pane limit or a required field left empty (title); if it happens again, send the screen. |

Verification: full gate green; `tests/beta-0-9-6.mjs` 34 tests (new pins for the prompt rules and `effort:'medium'`); qa 11/11 identical, functions 401 unsigned.
QA data left: the 45-day trip has an in-progress stubbed "זמרים ישראלים" game (secret from a stub, no game consumed, no record); abandon it from the 21 שאלות page.
