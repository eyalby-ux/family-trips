# Implementation report — Beta 0.9.9 "הצעות ציוד" (Smart Packing List)

Branch `version/V7`. Not pushed. Not promoted. Deployed to the `qa` alias only.

## Commits and build
- `3629f28` — docs only (kickoff, scope, mockup, delivery plan V225), before any code.
- `4c25399` — the code, tests and `package.json` 0.9.9.
- QA build id: **`0.9.9-4c253992`** (https://qa--familytripz.netlify.app). `verify-site.mjs`: 11 of 11 files identical to the local `dist`; `familytrips-game-content`, `familytrips-smart-import`, `familytrips-admin-delete-account` answer 401 unsigned.
- Full gate `npm run check` (syntax checks + every test + production build): green.

## Where the code lives
| Piece | File |
|---|---|
| Server kind `generate_packing` | `netlify/functions/_shared/packing-suggestions.mjs` (own file), routed in `netlify/functions/game-content.mjs` |
| Quota give-back | `netlify/functions/_shared/smart-import-quota.mjs` (`refundDailyQuota`) |
| Review rules (pure) | `src/packing-suggestions.js` |
| Markup (pure) | `src/packing-suggestions-view.js` |
| Glue, marker, routing | `src/v5-app.js` |
| Client call | `src/game-content-client.js` (`generatePackingSuggestions`) |
| Rejected history, synced | `src/operational-data.js` (`rejectedPackingSuggestions` in `TRIP_TOP_LEVEL_FIELDS`, normalized to 60) |
| Tests | `tests/beta-0-9-9.mjs` (26 tests), registered in `package.json` |

## How the function change was deployed and tested
Deployed with the site to `qa` (`netlify deploy --alias qa --dir dist --no-build`). Tested (a) by unit tests with a mocked model (`runPackingSuggestions` takes `callModel`, `consumeQuota`, `refundQuota`), and (b) live on QA with one real model call (below).

## How a failed try does not spend the day's quota
The server **reserves first** (the existing atomic compare-and-swap counter, so two taps at once can never overshoot 10) and **gives the call back if the model fails**: `refundDailyQuota(user, day)` lowers the same counter by one with the same compare-and-swap, never below 0. The day is captured before the call, so a call that crosses midnight UTC refunds the right day. A refund that itself fails never hides the real error. Given back: model error / timeout / non-list answer. Counts: an answer with nothing new (frame G), or everything dropped as a duplicate. Refused before anything is spent: no destination. `consumeDailyQuota` is untouched. Verified by tests; the live failure path was exercised with a stubbed 502 (the screen), not with a real server failure.

## Every new Hebrew string
Entry: "הצעות ציוד מבוססות AI"; "מותאם ליעד, לתאריכים, למשתתפים ולתוכנית הטיול"; gate "הוסיפו יעד לטיול כדי לקבל הצעות."; offline "צריך חיבור לאינטרנט כדי לקבל הצעות."; notice "ההצעות שלא נבדקו לא נשמרו."; marker aria-label "הצעה חכמה".
Loading: "מכינים הצעות ציוד…" / "מתבסס על היעד, התאריכים, המשתתפים והפעילויות בתוכנית הטיול. זה יכול לקחת כמה שניות."
Review: title "הצעות ציוד"; "מבוסס על היעד, התאריכים, המשתתפים והפעילויות בתוכנית הטיול"; "שימוש בקריאת AI אחת מתוך המכסה היומית המשותפת · שום דבר לא נוסף לרשימה בלי אישור"; "משתתף:"; "משותף"; "הוספה ל-N משתתפים"; "אישור"; "אישור הכול (N)"; "סיום — חזרה לרשימת האריזה"; "עברתם על כל ההצעות."; "בעריכה"; "שמירה"; edit labels "שם הפריט", "קטגוריה"; aria "עריכה", "דחייה", "למי להוסיף", "סגירה".
Nothing new (G): "אין הצעות חדשות כרגע" / "בדקנו מול היעד, התאריכים והמשתתפים שלכם — נראה שהרשימה כבר מכילה את מה שמתאים. אפשר לנסות שוב בהמשך התכנון, למשל אחרי שמוסיפים פעילויות או משתתפים." / "חזרה לרשימת האריזה".
Failure (H): "לא הצלחנו להכין הצעות" / "קרתה תקלה זמנית וההצעות לא נוצרו. המכסה היומית שלכם לא נוצלה בניסיון הזה." / "נסו שוב". When the day is simply used up the screen shows the server's quota message instead (so the "not spent" line is never false), and the entry's title becomes "אי אפשר להכין הצעות עכשיו".

## One real batch from the model (QA Test Trip: Israel + Thailand, 1 Oct–1 Nov 2026, 5 participants)
Scope chosen by the model, then what the device showed:
| # | Suggestion | Category | Scope |
|---|---|---|---|
| 1 | תחתונים (7) | לבוש | each |
| 2 | מעיל קל לערב | לבוש | each |
| 3 | מעיל גשם מתקפל | לבוש | each |
| 4 | קרם הגנה | היגיינה | each |
| 5 | תכשיר דוחה יתושים | היגיינה | shared |
| 6 | מתאם חשמל אוניברסלי | ציוד אלקטרוני | shared |
| 7 | סוללת גיבוי לטלפונים | ציוד אלקטרוני | shared |
| 8 | תיק יום מתקפל | ציוד לטיולים | shared |
| 9 | בקבוק מים רב־פעמי | ציוד לטיולים | each |
| 10 | ערכת עזרה ראשונה | תרופות | shared |
| 11 | שקיות לכביסה מלוכלכת | כביסה | shared |
| 12 | משחק קלפים משפחתי | בילוי | shared |

Observations: no `one` suggestion in this batch (QA participants have almost no roles: only "בודק ראשי" and "אמא", no child); "תחתונים (7)" carries a quantity that the normalizer strips when comparing; the reasons were short and relevant (Thailand rain, mosquitoes, a 32-day trip).

## Live verification (phone size, signed in as owner)
Entry card under "קטגוריה"; loading; review with all 12 cards; unticking one person → "הוספה ל-4 משתתפים" → approve; reject without confirmation; edit and "שמירה" (card back, not approved, list unchanged; the live count excluded the card being edited); "אישור הכול"; the personal items appear only in the ticked participants' carousel views (עפרי, unticked, has no תחתונים; עמית has it); marker on suggested items; leave-with-cards shows the inline notice; nothing-new (no retry button) and failure (retry + way back) screens, with stubbed responses so no quota was spent. Not exercised live: the gate on a trip without a destination (unit-tested with the same `gameBuildGate`), a real server-side refund, the second-device sync of the rejected history.

## Where the mockup, scope or kickoff did not match the code
1. The entry is a card (frames A/B) titled "הצעות ציוד מבוססות AI", not a bare "✨ הצעות ציוד" button; the sparkle is the thin outline SVG, never the emoji.
2. Failure retry label is "נסו שוב" (kickoff) not "ניסיון חזרה" (mockup).
3. Duplicate matching also strips a bracketed quantity ("תחתונים (7)" = "תחתונים"), beyond "trimmed, lower case, no punctuation".
4. The dates (start/end) are sent, not just the trip length, so the model can reason about the season.
5. People are sent behind short references `p1..pN` (name + free-text role); no internal id leaves the device. The role is the participant's `relationship` field.
6. Editing one of the separate items from an "each" suggestion would have been refused by the manual form's "item with this name exists in another category" check (siblings share a name). The check is now skipped when the edited item's own name is unchanged; the older pin in `v7-4-content-model-gaps.mjs` was updated deliberately.
7. The marker sits before the item name inside the truncating name span (older `beta-0-8-phase-2-2` pin updated); `--accent` is not used as a text colour (contrast test), so the icon uses stroke colour.
8. Older tests pin `package.json` version regexes; widened to include 0.9.9 (as every release).
9. When the daily quota is used up the failure screen shows the server's own message rather than "quota not used".

## Left on the QA trip
The live run approved 9 items into QA Test Trip's Packing list (new/existing categories: לבוש, היגיינה, ציוד אלקטרוני, ציוד לטיולים, תרופות, כביסה, בילוי) and recorded one rejected suggestion ("מעיל קל לערב"). They were left so QA can see the marker and the carousel; delete them freely.

## What QA needs
See `QA_BRIEF_0_9_9.md`.
