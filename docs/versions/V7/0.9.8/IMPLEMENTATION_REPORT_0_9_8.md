# Beta 0.9.8 — המתחזה (The Imposter) — Implementation report

Build on qa: **`0.9.8-4d8efe13`** (the word round was made minimal after the PO's design request; earlier qa builds: `0.9.8-f68b3612`, `0.9.8-a80c828d`, `0.9.8-2b88ce33`). Not promoted to Production. **Pushed** to `origin/version/V7` (up to `4d8efe1`) on the PO's "apply all and push it".

## Commits (branch `version/V7`, pushed)

| Commit | What |
|---|---|
| `1021987` | Docs only, before any code: kickoff, scope, mockup, delivery plan V222 |
| `f68b361` | The game: rules, screens, server kind, client call, built-in entry, wiring, CSS, tests, version 0.9.8 |
| `a80c828` | Polish found in live check: secondary buttons use the app's `btn ghost`, pass-screen names as chips (button stays reachable with 5+ players), caption of "משחק נוסף" under its label |
| `120ce86` | Docs: this report, the QA brief, the planning summary |
| `2b88ce3` | **Minimal word round** (PO design request): only the lap chip, the current player and the next player; order list, heading and instructions paragraph removed; the order rule added to "איך משחקים" on the game page; tests updated |
| `4d8efe1` | Word-round card made shorter so the whole screen fits 375×667 without scrolling |

## What was built

- **New built-in game** `game-imposter` — "המתחזה", 3 ומעלה, 10–20 דקות, ללא ציוד, `onTheGo`, interactive. Pushed into every saved trip by the existing push-if-missing logic (no migration); the saved record is normalized on every load (`normalizeImposterData`).
- **Pure rules** `src/imposter.js` (no DOM, no network), **screens** `src/imposter-view.js`, glue in `src/v5-app.js` (`im*` functions and `im-*` actions), styles `.im-*` in `src/styles.css`.
- **Server kind** `generate_imposter_pairs` in `netlify/functions/_shared/imposter-pairs.mjs`, routed in `game-content.mjs` (same auth, trip check, audit and model wiring as `generate_story_words`; spends **one** call of the shared 10 per day via `consumeDailyQuota`, counted before the model is called). Client: `generateImposterPairs` in `src/game-content-client.js`.
- **Everything the game needs is on the game record** (`game.imposter`: laps, hidden list, recent words, last imposter, session in progress), so a game resumes on any device. Screen state (secret open, peek, frame 9, "building") is **not** saved: a reload lands on "pass the phone", never on a secret.

## How the function change was deployed and tested

- Tested by behaviour with a mocked model call (`runImposterPairs`), in one test: one model call, one quota call (shared pool), refused without a destination **before** quota is spent, hint-contains-word dropped, word-contains-hint dropped, recent words never reused, duplicates, Latin letters, empty/long entries dropped, list capped, too-few-pairs → `empty_generation` (502), prompt rules pinned, schema pinned, source pins for the route and the client call.
- Deployed with `npx netlify deploy --alias qa --dir dist --no-build` (the function ships with the site). `verify-site.mjs` on qa: 11 of 11 files identical to local `dist`, build `0.9.8-a80c828d` at the time (re-verified for every later deploy; latest `0.9.8-4d8efe13`: 11 of 11 identical, all three functions 401 unsigned), `familytrips-game-content` answers 401 unsigned.
- **Real model call, live, signed in as the owner on QA Test Trip: twice** (first list, then the rebuild after the list was used up). Both succeeded. Today's shared pool: 2 of 10 spent by this verification.

## Caps chosen

| Cap | Value | Where |
|---|---|---|
| Pairs asked from the model | about 20 | prompt |
| Pairs kept from one answer | at most 24 | `IMPOSTER_MAX_PAIRS` (server) and `POOL_MAX_PAIRS` (saved data) |
| Minimum for a list | 8, else `empty_generation` | `IMPOSTER_MIN_PAIRS` |
| Word | ≤ 30 characters, ≤ 4 parts | server and saved data |
| Hint | ≤ 30 characters, ≤ 3 parts | server and saved data |
| Recent words remembered per trip | 120 (oldest dropped) | `RECENT_CAP` / `MAX_RECENT_PAIRS`, sent with every build |
| Laps | 1–10 or "בלי הגבלה" (stored as 0), default 3, last choice remembered per trip | `game.imposter.laps` |
| Players | at least 3 | shared setup screen (`gameSetupMin`) and the start button |

Model: same as the story words (`gpt-5.6-luna`, reasoning `low`, 4000 output tokens, strict JSON schema).

## Example lists the model produced for QA Test Trip (destination ישראל; the trip has a stadium, a train, a zoo, hotels…)

First build (20 pairs, all kept): אצטדיון←קהל, ישראל←דגל, בנגקוק←מקדש, חוף←חול, סכר←מים, מזוודה←נסיעה, טלפון←צלצול, אי←ים, מפה←כיוון, מוזיאון←ציור, פוקט←תאילנד, דרכון←גבול, גן חיות←כלוב, רכבת←לילה, קרוסלה←סיבוב, סירה←אגם, יער←שביל, מלון←מיטה, כדורגל←שער, פיל←אוזניים.

Second build after the first list was used up (19 kept; **none** of the 20 earlier words came back — the "recent" words work live): מקדש←תפילה, כרטיס←נייר, זברה←שחור, גביע←ניצחון, מגדל←גבוה, תרמיל←טיול, גירפה←צוואר, גלריה←ציור, קוף←בננה, שער←כניסה, במה←הופעה, נמר←פסים, מצפן←שביל, אולם←כיסאות, מזרן←שינה, דשא←פיקניק, בוץ←גשם, אמפיתיאטרון←קהל, ארמון←מלך.

Quality notes for the PO: hints are broad and linked as asked. Some words come from the test trip's odd test data (a Bangkok/Phuket item inside an Israel trip), which is expected on QA Test Trip. A few words are less "of the trip" than "of any trip" (טלפון, מפה, מזוודה, דרכון): that is the "general travel words" bucket of the prompt. The model did not return any hint containing its word in these two answers; the server filter is the safety net.

## Every new Hebrew string

**Catalog and page (frame 1):** המתחזה · 3 ומעלה · 10–20 דקות · ללא ציוד · כולם מקבלים מילה מהטיול, חוץ ממתחזה אחד שמקבל רק רמז. כל אחד בתורו אומר מילה שקשורה למילה. מי המתחזה? · משתתפים · {N} נבחרו: {שמות} · צריך לפחות 3 משתתפים. (under the row) · צריך לפחות 3 משתתפים (under the button) · אין עדיין משתתפים. הוסיפו משתתפים בהגדרות הטיול. · כמה סבבים? · בלי הגבלה · בכל סבב כל אחד אומר מילה אחת. אפשר לגלות את המתחזה גם לפני הסוף. · מאגר המילים של הטיול · {N} מתוך {M} נשארו · נבנה מהיעד, מהמלונות ומהפעילויות. המילים מוסתרות, ככה שכולם יכולים לשחק. עובד גם בלי חיבור. · רשימה חדשה · צריך חיבור כדי לבנות רשימה חדשה. · עוד אין רשימת מילים · הרשימה נבנית מהיעד, מהמלונות ומהפעילויות של הטיול כשמתחילים משחק. · צריך חיבור כדי לבנות מילים · בניית רשימה · בונים רשימת מילים לטיול… · איך משחקים · מעבירים את הטלפון. כל אחד מסתכל לבד על המילה שלו. · בתורו, כל אחד אומר בקול מילה שקשורה למילה. · סדר המשחק נקבע אקראית ע"י האפליקציה ונשאר קבוע בכל הסבבים; אחרי המילה האחרונה עוברים לגילוי (the PO's own sentence, verbatim) · בסוף מצביעים יחד על החשוד ומגלים מי המתחזה. · משחק חדש · יש משחק באמצע · להמשיך (the line under "יש משחק באמצע" is "מעבירים את הטלפון" or "סבב N מתוך M").

**Shared participants screen:** בחרו לפחות שלושה משתתפים. · {N} משתתפים — מתחזה אחד, כל אחד בתורו

**Asks and messages:** יש משחק באמצע. להתחיל משחק חדש? המשחק שבאמצע לא יישמר. · להחליף את הרשימה? המילים שלא שוחקו יוחלפו ברשימה חדשה. הבנייה משתמשת באחת מ-10 הפעולות החכמות של היום. · צריך לפחות 3 משתתפים · לא ניתן להתחיל משחק. נסו שוב. · בניית הרשימה נכשלה. נסו שוב בעוד רגע. · (server errors reuse the existing messages)

**Passing (frame 2):** כל אחד מסתכל לבד · העבירו את הטלפון ל · שאף אחד אחר לא יסתכל! · אני {שם}, הצגה

**Private screens (frames 3–4):** המילה שלכם · אתם המתחזה · הרמז · {N} מתוך {M} · מסך פרטי · מסך פרטי · הסתרה והעברה ל{שם} · הסתרה, ומתחילים את הסבב · הסתרה וחזרה לסבב · *(notes, written by me — see below)* אמרו בתורכם מילה שקשורה אליה, בלי לגלות אותה. · נסו לגלות את המילה מהמילים של האחרים, ואל תיתפסו.

**Peek:** הצצה למילה שלי · מי מציץ? · בחרו את השם שלכם. שאר המשתתפים לא מסתכלים. · חזרה לסבב

**Word round (frame 5, minimal since `2b88ce3`):** סבב {N} מתוך {M} (unlimited: סבב {N}) · התור של · {שם} · ואחר כך: {שם} · זו המילה האחרונה · הצצה למילה שלי · הבא: {שם} · זו המילה האחרונה, לגילוי · מוכנים? גלו מי המתחזה. **Removed from this screen:** the heading "התור של {שם}", "אומרים מילה בקול", "התור לומר מילה", "סדר האמירה (האפליקציה בחרה)", the numbered list with "עכשיו", and the paragraph "האפליקציה מגרילה את הסדר…" (the order rule now lives on the game page, see above; "הסבבים נמשכים עד שמוכנים לגלות." is no longer shown anywhere).

**Reveal (frame 6):** גלו מי המתחזה · אחרי {N} סבבים / אחרי סבב אחד / באמצע סבב {N} / לפני הסבב הראשון · המתחזה בסבב הזה · המילה · הרמז של המתחזה · תפסתם את המתחזה? · כן, תפסנו · לא

**Result (frames 7–8):** סוף המשחק · ניצחון למשפחה! · תפסתם את המתחזה. · ניצחון למתחזה! · ההסוואה של {שם} הצליחה. · המתחזה · המילה · הרמז · משחק נוסף · אותם משתתפים, מילה חדשה ומתחזה חדש · חזרה · celebration captions: תפסתם את המתחזה / ההסוואה של {שם} הצליחה

**Frame 9:** המילים נגמרו · שיחקתם עם כל {N} המילים ברשימה. אפשר לבנות רשימה חדשה מהטיול, עם מילים אחרות. · משתמש באחת מ-10 הפעולות החכמות של היום · בניית רשימה חדשה · לא עכשיו · המילים נגמרו. צריך חיבור כדי לבנות רשימה חדשה.

## What did not fit the mockup or the prompt (decisions, flagged for the PO)

1. **Strings I wrote because the kickoff gave none:** the two notes under the private screens, "מי מציץ?" and its line, "זו המילה האחרונה" / "זו המילה האחרונה, לגילוי", "הסבבים נמשכים עד שמוכנים לגלות.", "יש משחק באמצע" card, the confirm texts, "אין עדיין משתתפים…". The two private notes are written to be the same length so the screens look alike.
2. **Frame 2 list as chips:** the mockup shows the passing order as a column for four players. With five the "אני …, הצגה" button fell below the fold on a 375×812 phone, so the names are wrapped chips on this screen only. The word round no longer lists the players at all (see 8), so it needs no scroll for any number of players.
3. **Frame 9 appears when "משחק חדש" is pressed** on a used-up list (not right after the last game), so the family finishes the result screen first.
4. **The hidden list is hidden in the UI, not encrypted:** the pairs are plain data on the game record in Firestore (as the kickoff said). Anyone who reads the trip's data directly (or a technical Editor) can see them. Not shown anywhere in the app.
5. **"משחק חדש" with no list while online builds the list first (one call), then deals.** With a list it deals with no call.
6. **Starting a game with a game in progress asks first; frame 9 does not ask** (nothing is dealt there). The ask comes later, if a new list is built and a game would replace the one in progress.
7. **Rapid-fire writes:** driving the word round with programmatic taps 60 ms apart lost 4 of 19 "הבא" writes (my hypothesis: a sync snapshot of an earlier write arrived after a later one and replaced it; not investigated further). At a human pace (400 ms) it is exact (15 of 15). The same sync pattern exists in the other turn games; not changed in this version.

8. **Minimal word round (PO design request, with a mock-up):** the screen shows only the lap chip, "התור של {שם}" and "ואחר כך: {שם}", then the three buttons. The numbered order, the heading and the instructions are gone; the PO supplied the sentence for the game page. Differences from the mock-up: the next line says "ואחר כך:" (gender-neutral) instead of "אחריו/אחריה". With "בלי הגבלה" there is no last word, so the page sentence "אחרי המילה האחרונה עוברים לגילוי" does not strictly apply there (the hint under the laps choice still says the reveal can come any time). A player can no longer see the speaking order during play; it is only the next name.

## Tests

`tests/beta-0-9-8.mjs` — 21 tests (frame 5 test now asserts there is no `<li>`, no `im-order`, no "סדר האמירה", no instructions paragraph and no `<h3>` on the round screen), registered in `package.json` (`test` and the syntax-check list). Covers: the catalog entry and the push into saved trips (other games untouched, damaged record cleaned), the list (counts only, caps, one pair per game, replace, exhausted, recent words capped), a game (≥3, one imposter at random over many seeds, not the same twice in a row, imposter can speak first, laps clamp), the secret look and the **same private-screen structure** for word and hint (markup compared with the text stripped; CSS has no rule that tells them apart), the word round (same order every lap, "סבב N מתוך M", auto-reveal after the last word, early reveal, unlimited never ends), the end (both results, no score key anywhere, "משחק נוסף" deals a new pair and imposter), resume (JSON round trip, damaged sessions dropped, screen state not saved), frames 1–9 renders, nothing renders the pairs on the shared screens, the server kind (above), wiring pins. Older tests changed deliberately: version patterns widened to 0.9.8 (`beta-0-9-4-1`, `-5`, `-5-1…-5-5`, `-6`, `-7`), the `gameSetupMin` source pin (`beta-0-9-3`, `-4`, `-7`), and the list of built-ins created by the sync baseline (`beta-0-9-3`, now includes `game-imposter`). `npm run check` (syntax + all tests + build): green.

## Live verification (phone size 375×812, signed in as the owner, qa `0.9.8-a80c828d`)

Frame 1 as built · participants screen (2 → "בחרו לפחות שלושה משתתפים." and "שמירה" off; 3 and 5 fine) · real list build (20 pairs, "20 מתוך 20 נשארו", no word anywhere on screen) · frame 2 · five private screens: exactly one imposter, four identical words, **one markup structure** for all five · peek for every name · word round with drawn order and "עכשיו" · 15 words → straight to the reveal "אחרי 3 סבבים" · "כן, תפסנו" → "ניצחון למשפחה!" + shared celebration · "לא" → "ניצחון למתחזה! ההסוואה של … הצליחה." + celebration · "משחק נוסף" · reload mid-game → "יש משחק באמצע · סבב 1 מתוך 3 · להמשיך", no secret · 18 games to use the list up → "0 מתוך 20" → frame 9 → "בניית רשימה חדשה" built a second list with none of the old words and started a game · offline (simulated): game starts from the saved list, "רשימה חדשה" off with its note, offline strip shows.

Not verified live: a second device / Editor for resume (covered by the data being on the game record and by the JSON round-trip test), offline with **no** saved list (unit-tested render and disabled start), the "רשימה חדשה" confirm dialog (source-pinned).

## Live verification of the minimal word round (phone size 375×667, qa `0.9.8-4d8efe13`)

Resumed the game in progress: the screen reads "המתחזה · סבב 1 מתוך 1 · התור של · דניאל · ואחר כך: עפרי · הצצה למילה שלי · הבא: עפרי · מוכנים? גלו מי המתחזה", no list items. All three buttons end above the bottom navigation (last link bottom 574 px, navigation top 580 px): **no scrolling on the smallest phone I tested.** The first build of this screen (`0.9.8-2b88ce33`) was too tall at that size, which is why `4d8efe1` shortened the card. Not re-played end to end after this change: the turn logic and the "הבא" action are untouched (21 tests green).

## QA Test Trip state left behind

Five participants selected, no game in progress, list of 19 pairs with 18 unused (the first 20-pair list was used up during verification).
