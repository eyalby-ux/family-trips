# HMI critique — Release 1.1 (Part A, steps A1–A2)

**Status: report only. No app code has been changed. Waiting for the Product Owner's approval of the fix list (§3).**

- **Build reviewed:** `qa`, `1.0-a0e1432d` (the same build that is on Production).
- **How:** the design-critique skill (`design-skills:design-critique`, the plugin `64191f50-3277-408e-9eca-3ef47f62a254`) was available and was used: heuristic pass (Nielsen), UX-law check, Krug test, excise audit, IA and UX-writing passes. Every finding below names its principle.
- **Where:** the built-in browser at **390 px wide**, Hebrew, right to left, signed in as the Owner, trip "QA Test Trip". Next to each screen I also ran a small script that measures what the eye can't: tap-target sizes (target ≥ 44 px), font sizes, text contrast (WCAG AA), horizontal overflow, and where the main button sits on the page.
- **Date:** 2026-12-16. Screenshots are in `hmi-screenshots/` (the top bar with the signed-in name and email is cropped off every image; the Settings → sharing screen is not included because it shows an invited family address).
- **Size key:** **S** = copy or a few lines of CSS/markup, under an hour including the test. **M** = needs design or JavaScript and a phone check, about half a day.

## 1. Summary

The app is in good shape for a trip: **no screen scrolls sideways, no text failed the contrast check, every icon-only button has an accessible name, and the lists, Today, Settings and the simple game screens (Trivia question, Pantomime and Trivia setup) are calm and clear.**

The problems are concentrated in three places:

1. **The tick boxes are too small.** On Today, Tasks, Shopping and Packing the tick is a 22 × 22 px box sitting right next to a button that opens the edit page. A slightly missed tap opens the wrong screen. This is the most frequent action in the app (**H1**).
2. **The Smart Import review screen is five screens long.** The "אישור ויצירת פריט" button is about 4,300 px down the page, because the "all captured information" panel opens by default (**H2**).
3. **English text inside Hebrew blocks is scrambled.** Hotel notes (cancellation policy, address, guarantee) and the dates on the review screen come out with full stops at the start of lines and "22 October 2026, 11:00" reading as "October 2026, 11:00 22". It is the text the family will read abroad (**H3**).

Counts: **3 High, 16 Medium (10 small, 6 larger), 10 Low.**

## 2. Findings, ranked

### High

#### H1 — Tick boxes are 22 × 22 px, next to a button that opens the edit page
- **Screens:** Today (quick tasks), Tasks, Shopping, Packing, Packing suggestions review, Smart Import review (person tick boxes). Screenshots `01-today`, `18-packing`, `20-packing-suggestions-review`, `21-tasks`, `22-shopping`.
- **What's wrong:** measured 22 × 22 px on every one (3 on Today, 8 on Tasks, 6 on Shopping, 14 on Packing, 14 on the suggestions review). The 8–11 px margin around the box is not tappable. The row next to it is a button that opens the item's edit page (`.task-compact input[type="checkbox"]{width:22px;height:22px;margin:8px}`, `styles.css:164, 756`; `.pack-row-wrapper .check-row input` at `:610`).
- **Principle:** Fitts's law; error prevention (H5). Target below 44 px, with a *different* action one finger-width away.
- **Why it matters:** ticking things off is the thing people do in the airport queue, one-handed. A near-miss opens a form instead.
- **Proposed fix:** keep the look, grow the tappable area to 44 × 44 px (invisible hit area around the same visual box). Same fix on the packing-suggestion person ticks and the review screen's participant ticks. **Size M** (several rules, and it needs a real-phone check).

#### H2 — Smart Import review: the approve button is ~4,300 px down the page
- **Screen:** Smart Import → review ("בדיקת הצעה"). Screenshots `12-smart-import-review-top`, `13-smart-import-review-evidence`.
- **What's wrong:** the page is 4,567 px tall (about 5.4 screens at 390 × 844). "אישור ויצירת פריט" / "שמירת עריכה" are at y ≈ 4,305 and are **not sticky**. The reason: the evidence panel "כל המידע והראיות שנקלטו (10)" is **open by default** (`<details class="evidence-panel" open>`, `v5-app.js:2477`) and is 1,380 px tall, before the editable form (7 fieldsets).
- **Principle:** Fitts's law; excise (navigational); "false floor" (main action below the fold, no cue).
- **Why it matters:** it is the one step where the family confirms what the AI read from a booking. The thing they must press is hardest to reach.
- **Proposed fix:**
  - **H2a (S):** collapse the evidence panel by default (remove `open`).
  - **H2b (M):** make the approve / save / reject row a sticky bar at the bottom of the review screen (above the bottom navigation).

#### H3 — English text inside Hebrew blocks is laid out wrongly (bidirectional text)
- **Screens:** an item's page, "הערות" (`06-item-hotel`, `07-item-notes-bidi`); Smart Import review evidence panel (`13-smart-import-review-evidence`); Timeline day view line "לינה באותו לילה" (`05-timeline-day-list`).
- **What's wrong:**
  - Item notes imported from an English booking show with the full stops at the **start** of lines (".Extra bed: Includes 1 extra …", ".applies until 6 December 2026") and every paragraph right-aligned. The notes element is `<p class="preserve-lines">` with no `dir` (`v5-app.js:2328`).
  - On the review screen the date `22 October 2026, 11:00` reads **"October 2026, 11:00 22"**, and "Check-in is … at 15:00." ends with a stray leading ".15:00". The same markup (`v5-app.js:2477`, `field.rawValue` and `field.evidence`).
  - In the day view "… · לילה 1 מ־2" wraps so that "1 מ־2" sits alone on a second line.
- **Principle:** right-to-left / mixed-script handling (kickoff list); match between system and the real world (H2).
- **Why it matters:** hotel notes carry the cancellation policy, guarantee, address and file numbers, and they are almost always English or Thai.
- **Proposed fix (S):** add `dir="auto"` (and `text-align:start`) to the notes paragraph and to the review's raw values, wrap the Latin fragments of the day-view line in `<bdi>`. No change to stored data.

### Medium — small, proposed for before the trip

| ID | Screen (screenshot) | What's wrong | Principle | Proposed fix | Size |
|---|---|---|---|---|---|
| **M1** | Documents list (`09-documents`) | Long file names are hard-cut at the edge **with no "…"**, so "TR-005-Ticket_5767…" appears three times and the documents can't be told apart. `.doc-name bdi{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}` (`styles.css:672`) clips left-to-right text inside a right-to-left row, so the ellipsis is not drawn. | Recognition over recall (H6); consistency | Let the name wrap to two lines (`white-space:normal; overflow-wrap:anywhere`). | S |
| **M2** | Add sheet (`10-add-document`) | The five tabs (ידני / מסמך / קישור / משימה / הוצאה) wrap to two rows, leaving "הוצאה" alone on the second. | Law of proximity; Prägnanz | One row of five (tighter padding) or a 3 + 2 grid. | S |
| **M3** | Packing suggestions, loading (`19-packing-suggestions-loading`) | While the AI builds the packing list the screen cycles "קורא את המסמך / מזהה פרטים / מכין טיוטה", words for reading a document. No document is involved. The view passes only a label and a note to the loader, so it inherits the Smart Import phrases (`packing-suggestions-view.js:30`). | Match with the real world (H2); system status (H1) | Pass its own phrases, for example "בוחרים לפי היעד והתאריכים / מתאימים למשתתפים / מכינים טיוטה". | S |
| **M4** | Add → document (`10-add-document`) | The last sentence of the consent line is hard to parse: "ללא סימון — שמירת המקור בלבד — ללא AI." (two dashes in one sentence). | UX writing: usable | "בלי סימון: המסמך רק נשמר, בלי ניתוח AI." | S |
| **M5** | Smart Import review, top (`12-smart-import-review-top`) | A red alert box for a harmless note ("המיקום נשמר כשם המלון בלבד; לא אומתו קואורדינטות."), and its action "התעלמות" is a 52 × 20 px link. | Law of similarity (red = error elsewhere); Fitts's law | Neutral/amber tone, and make "התעלמות" a 44 px button. | S |
| **M6** | Tasks (`21-tasks`) | Four filter menus take the first ~330 px, and two are clipped: "כל העדיפוי…", "כל התאריכ…". The list starts at y ≈ 460. | Aesthetic and minimalist design (H8); truncation | Shorten the "all" labels to "הכול" so they fit. (Collapsing the filters is **M13**, later.) | S |
| **M7** | Settings → participants (`24-settings-participants`) | Every participant, women and girls included, is labelled "פעיל" (masculine); "לא פעיל" likewise (`v5-app.js`, participant row). | Inclusive language | Gender-neutral wording, for example "בטיול" / "לא בטיול". | S |
| **M8** | Game "מזכיר לי" setup (`33-game-remind-me`) | A 10-line rules paragraph before anything else; the start button "התחל פעילות" is at y ≈ 1,091 (1.3 screens down). | Scanning (Krug); working memory | Show the first two lines, the rest behind "איך משחקים". | S |
| **M9** | Games list (`27-games-list`) | The four filters are icon-only (favourites, "10", car, people). The accessible names exist, but a phone has no hover tooltip, so nobody sees "מועדפים / 10 דקות / בנסיעה / לכולם". The "10" is 9.5 px. | Icon-only labels (IA); recognition over recall | Short text beside each icon, or a one-line legend. | S |
| **M10** | Expenses → participants, participant page (`16-…`, `17-expenses-participant-page`) | "לא כולל סכום אחד ללא שער" is repeated on every card with no hint how to fix it; "מסודר" is unclear. | Help users recover (H9); UX writing | "לא כולל סכום אחד במטבע זר ללא שער. אפשר להוסיף שער ב־הגדרות › מטבעות ושערי חליפין." and "מסודר" → "אין יתרה פתוחה" (that line already exists on the page). | S |

### Medium — larger, proposed for after the trip

| ID | Screen | What's wrong | Principle | Proposed fix |
|---|---|---|---|---|
| **M11** | Packing, Expenses, Games | One salmon/red tint means "overdue" (Tasks) and also "AI suggestions" card (Packing), "פעילויות" row (Expenses), "קטגוריה משלכם" and "התחלה חכמה" cards (Games), the "לבוש" tag. | Law of similarity | Reserve red for errors and overdue; give "suggestions" its own calm tint. (A visual decision for you.) |
| **M12** | Game setups: המתחזה (start at y ≈ 1,018), ניחוש הרגעים (787–844), Bingo, 21 שאלות | The start button is below the fold on 5 of 8 games. Pantomime, Trivia and Story show it on the first screen (good). | Fitts's law; false floor | A sticky "start" bar on the setup screens. |
| **M13** | Tasks | The filters (M6) as a "סינון" chip row that opens a sheet. | Excise | After the trip. |
| **M14** | Smart Import review → evidence panel | Labels are the raw English field names ("Hotel", "Check-in time", "Total"…) inside a Hebrew screen. | Match with the real world (H2) | Hebrew labels (a mapping), or keep the panel collapsed (H2a) and leave it as a "developer" view. |
| **M15** | Documents | 42 documents in one 4,447 px list, no search; a new upload lands at the bottom. | Hick's law; Miller's law | Search box, newest first. |
| **M16** | Expenses → "הוצאה חדשה" | Eight fields for the most frequent expense action (amount, currency, link to item, domain, date, description, who it's for, who paid). | Posture mismatch; excise | A two-step quick add: amount + description, the rest optional under "עוד". |

### Low

| ID | Screen | Note |
|---|---|---|
| L1 | Documents, Expenses, Settings | Lists are joined with an **Arabic comma "،"** instead of the Hebrew ",": `v5-app.js:621, 812, 2263, 2662, 2926, 2969` (e.g. "מקושר ל־Stena Line — מעבורת، Hyatt Regency Phuket"). Some tests pin the string. |
| L2 | Timeline → trip overview (`02-timeline-trip`) | Overview text is 11.5 px (טיסות / מלונות / "1–5"), "+3" in the week grid 11 px; the stay chips measure 30 × 26 and 51 × 26 px (below 44). |
| L3 | Documents (`09-documents`) | The filter-chip row scrolls sideways, but the fourth chip is cut with no fade or arrow, so it doesn't look scrollable. |
| L4 | Settings (`23-settings`) | The row "מחיקה" opens a page, but its label doesn't say what is deleted (the trip). "מחיקת הטיול" is clearer. |
| L5 | Settings → אודות (`26-settings-about`) | Shows only the build line. |
| L6 | Expenses → participant page (`17-…`) | Empty states ("אין הוצאות.", "עדיין לא סומנו העברות.") don't say what to do next. |
| L7 | Smart Import, analysing (`11-smart-import-analysing`) | A greyed, disabled "המשך" button stays on screen; "אין צורך לסגור את המסך" (also on the Trivia and Pantomime loaders) is odd Hebrew: "אפשר להמתין כאן". |
| L8 | Shopping (`22-shopping`) | "מקומות קניה" vs "רשימת קניות": two spellings on one screen. |
| L9 | Games list | All eight games carry the same dice icon. |
| L10 | Timeline → trip | The first screen is a summary (chips, lodging bar, calendar), not "what's next"; fine for planning, less so on the trip. |

### What looked good
- No screen overflows sideways at 390 px; no text under AA contrast in the computed-style check (not a full WCAG audit).
- Every icon-only button measured has an accessible name and is 44 × 44 px (back, close, edit, reject, the four game filters).
- Trivia question screen: one question, one button, nothing else. Pantomime and Trivia setups show the primary button on the first screen. This is the pattern to copy for the other games.
- Today, Trip Center, Settings and the Documents header are clear (one heading, one primary action).

### 2b. Findings from a second reviewer (reported by the Product Owner, 2026-12-16)

A separate agent walked the main screens of "טיול דמו · תאילנד" on a 375 px phone and reported the five points below. **I have not reproduced them; my pass was at 390 px on "QA Test Trip".** My triage:

| # | Reported | My read | Proposed handling |
|---|---|---|---|
| 1 | Add (+) sheet doesn't cover the bottom navigation, the round "+" button sits inside the form; "הוצאה" alone on a second row | The "הוצאה" orphan is my **M2** (confirmed at 390). At 390 the sheet did cover the bottom navigation in my screenshots (`10-add-document`), and the first frame I took during the opening animation showed the page behind it, so the overlap may be an animation or 375 px effect. **Needs a repro at 375 px.** | Join M2 (S). Check the overlap at 375 px before fixing. |
| 2 | Trip-list buttons and Trip Center tiles have no accessible name | Not confirmed and probably a false alarm: those buttons take their name from their visible text (e.g. "טיסות", "2 פריטים"), which is valid, and the accessibility-tree dump I use only prints names for elements with an explicit `aria-label`. The tiles that really are icon-only (back, close, edit, reject, game filters) do have labels. | Re-test with a screen reader or the browser's accessibility inspector before changing anything. |
| 3 | Flight page shows only "מיקום: TLV", no landing airport | Likely the demo trip's data (only the departure was entered). | Not a UI fix. Check how a flight with both airports renders. |
| 4 | At 375 px: the year is cut in the dates header ("1 בדצמ׳ 26…"); "4 לילות" is cut in the lodging bar; "2026" wraps to its own line in the month heading | Plausible: I measured no overflow at 390 px, and these are width-sensitive. Same family as my **L2** (small, tight text in the timeline overview). | Proposed as one small fix (S): allow those labels to wrap or shorten the date format. Repro at 375 px first. |
| 5 | Ended trip: "היום" still shows "תאילנד · 16 בדצמ׳" and overdue tasks | I saw the same on "QA Test Trip" (pill "הסתיים", overdue tasks). A behaviour decision rather than a bug. | **For you to decide:** for an ended trip, should "היום" show a "the trip has ended" summary instead? Not in the before-the-trip list. |

Items 1 and 4 would be added to the "before the trip" list as one **S** each once reproduced at 375 px.

## 3. Proposed fix lists

### Before the trip (proposed): 3 High + 10 small Medium

| # | ID | Fix | Size |
|---|---|---|---|
| 1 | H1 | 44 px tap area for every tick box | M |
| 2 | H2a | Collapse the evidence panel on the review screen | S |
| 3 | H2b | Sticky approve / reject bar on the review screen | M |
| 4 | H3 | `dir="auto"` on notes and review values; `<bdi>` on the day-view line | S |
| 5 | M1 | Document names wrap instead of being clipped | S |
| 6 | M2 | Add-sheet tabs on one row (or 3 + 2) | S |
| 7 | M3 | Packing loader uses its own phrases | S |
| 8 | M4 | Consent sentence rewritten | S |
| 9 | M5 | Review warning in a neutral tone; "התעלמות" 44 px | S |
| 10 | M6 | "הכול" labels so the Tasks filters aren't clipped | S |
| 11 | M7 | Gender-neutral "פעיל / לא פעיל" | S |
| 12 | M8 | "מזכיר לי" rules collapsed to two lines | S |
| 13 | M9 | Text on the games filter chips | S |
| 14 | M10 | Clearer "ללא שער" message with the way out | S |

**Total: 12 × S + 2 × M** (H1, H2b). About three working days with the phone checks, in line with "a few days" for the whole of 1.1. If you want it smaller, the cut I'd make is **H2b** (sticky bar), since H2a alone brings the review down to about 3,200 px and puts the button two screens up.

### After the trip
M11, M12, M13, M14, M15, M16, and all Low items (L1–L10). L1 (the Arabic comma) and L8 (spelling) are one-line fixes if you want them moved up.

## 4. What this pass did not cover (honest gaps)

- **Document viewer:** opening a document in the in-app browser hands the file to a download, so the viewer can't be judged here. It goes into the phone checklist (Part B).
- **In-play game screens:** I reviewed the setup screen of all eight games and the question screen of Trivia. The in-play screens of the other seven (turn, reveal, results) were not walked, because starting a game writes a session into the shared QA trip and three of them call the AI. They're covered by the real-phone checks, and they are the first thing I'd look at if you approve a second pass.
- **Offline, error and quota states:** not reachable from here; they're in Part B.
- **Expenses → transfers:** the screen exists ("העברות") but the QA trip has no data for it, so only its empty state was seen.
- **Smart Import and packing suggestions** were run once each, for real:
  - one synthetic booking image drawn in the page (no real data), analysed, then rejected, and the stored document deleted through the app (the document count is back to 42);
  - one packing-suggestions run, closed without adding anything.
  Both used one call each of the shared daily AI pool.

## 5. Screenshot index

`01-today` · `02-timeline-trip` · `03-timeline-day-strip` · `04-timeline-calendar` · `05-timeline-day-list` · `06-item-hotel` · `07-item-notes-bidi` · `08-trip-center` · `09-documents` · `10-add-document` · `11-smart-import-analysing` · `12-smart-import-review-top` · `13-smart-import-review-evidence` · `14-expenses-domain` · `15-expenses-quick-add` · `16-expenses-participants` · `17-expenses-participant-page` · `18-packing` · `19-packing-suggestions-loading` · `20-packing-suggestions-review` · `21-tasks` · `22-shopping` · `23-settings` · `24-settings-participants` · `26-settings-about` · `27-games-list` · `28-game-imposter-setup` · `29-game-21-questions` · `30-game-bingo` · `31-game-guess-the-moments` · `32-game-pantomime` · `33-game-remind-me` · `34-game-serial-story` · `35-game-trivia-setup` · `36-game-trivia-play` — all in `hmi-screenshots/`.

## 6. After the fixes (step A3, builds `1.1-575dfaa8` to `1.1-defcf425` on qa)

Scope: the 14 items you approved ("approve the before-the-trip list"). Nothing from the after-the-trip list (M11–M16, L1–L10) was touched. All checks below were made on qa at 390 px, signed in as the Owner, on the QA Test Trip; the Smart Import review screen was checked on a throwaway copy of its markup (no AI call, nothing saved) because opening a real one costs a call from the shared daily pool.

**A correction to §2 H1.** The form tick boxes (`pkPeople`, `docParticipant`, `priceBy`, `participantIds`) sit inside `.checkbox-field` labels that are already 44 px high, so their tap area was fine. The real defect was only the `.task-compact` rows: Today quick tasks, Tasks, Shopping and Packing rows. That is what is fixed. `.pack-row-wrapper .check-row` (one use) and the suggestion-review person ticks were left alone.

| # | What changed | Checked live |
|---|---|---|
| **H1** | `.task-compact` tick boxes are a 44 × 44 px target; the visible box is still 22 px (a drawn box on a larger hit area), with a check mark and a focus ring. | Today and Shopping measured 44 × 44. A tap 16 px beside the box centre toggled the item (then undone, data restored). Tasks and Packing use the same class; not measured separately. Before/after: `01-today` → `after/01-today-tickboxes-after`, `22-shopping` → `after/22-shopping-tickboxes-after`. |
| **H2a** | The evidence panel is closed by default. | Markup test; the panel appears only when a Smart Import proposal exists. |
| **H2b** | The approve / save / later / reject row is sticky, just above the bottom navigation (87 px). | On the throwaway copy: bar sits flush above the nav (gap 0), all four buttons 44 px high. `12-smart-import-review-top` → `after/12-review-actions-sticky-after` (a mock form, not a real proposal). |
| **H3** | `dir="auto"` on item notes, on the review's raw values and on the evidence lines; the "לילה 1 מ־2" part of the day-view night line is isolated in `<bdi>`. | Markup tests. English text inside a Hebrew note now aligns by its own direction. Not re-photographed. |
| **M1** | Long document names wrap to as many lines as needed (anywhere-break) instead of being cut without an ellipsis. | CSS test; not re-photographed. |
| **M2** | The five Add tiles (ידני, מסמך, קישור, משימה, הוצאה) share one row. | `10-add-document` → `after/10-add-sheet-five-tiles-after`. |
| **M3** | The packing loader says "בוחרים לפי היעד והתאריכים / מתאימים למשתתפים / מכינים טיוטה" instead of the document-reading phrases. | Render test (real module). Not run live: it costs an AI call. |
| **M4** | Consent sentence reworded (see the strings below). | Source test. |
| **M5** | The warning box on the review screen is neutral (page colour with a 1 px border) and "התעלמות" is a 44 px target. | On the throwaway copy: neutral background, link target 72 × 44. |
| **M6** | Tasks filters read "הכול" in the two that were clipped. | `21-tasks`: nothing clipped. |
| **M7** | A participant is "בטיול" / "לא בטיול". | Settings › Participants: "בטיול" ×5, "לא בטיול" ×1. |
| **M8** | A rules text longer than 200 characters is folded behind "איך משחקים" on every game page that prints its rules. | "מזכיר לי": fold present and closed; its start button moved from 1091 px to 901 px. It is still below the fold of a 844 px screen because the facts table and the "התחלה חכמה" card sit between (see §4 below). |
| **M9** | A one-line legend under the icon-only game filters: "מועדפים · 10 דקות · בנסיעה · לכולם". The icons stay (0.9.1 design). | Games list. |
| **M10** | "No exchange rate" notes say how to fix it, and "מסודר" reads "אין יתרה פתוחה" (see the strings below). | Source test; no unconverted amount in the QA trip to see it live. |

**Every Hebrew string that changed**

| Where | Before | After |
|---|---|---|
| Smart Import consent note (M4) | ללא סימון — שמירת המקור בלבד — ללא AI. | בלי סימון: המסמך רק נשמר, בלי ניתוח AI. |
| Packing loader phrases (M3) | קורא את המסמך / מזהה פרטים / מכין טיוטה | בוחרים לפי היעד והתאריכים / מתאימים למשתתפים / מכינים טיוטה |
| Tasks filter "all" (M6) | כל העדיפויות · כל התאריכים | הכול · הכול |
| Participant status (M7) | פעיל / לא פעיל | בטיול / לא בטיול |
| Long game rules (M8) | the whole text always shown | a closed "איך משחקים" row, text inside |
| Games legend (M9) | (none) | מועדפים · 10 דקות · בנסיעה · לכולם |
| Totals note (M10) | לא כולל סכום אחד במטבע ללא שער | the same, plus: אפשר להוסיף שער ב־הגדרות › מטבעות ושערי חליפין. |
| Balance label (M10) | מסודר (balance line, accessible name, tag) | אין יתרה פתוחה |
| Balances note (M10) | לא כולל סכום אחד ללא שער. | the same, plus the same sentence |
| New error message (security) | (none; the app showed a generic failure) | לא הצלחנו לאמת את הטיול כרגע. נסו שוב בעוד רגע. |

### Second reviewer's items (§2b)
- Item 4 (clipped year / "4 לילות" at 375 px): **not reproduced** at 375 px on the QA Test Trip (no horizontal overflow, no clipped header). It was seen on "טיול דמו · תאילנד", which has longer dates; to be re-checked there by the second reviewer. Not fixed.
- Item 1 (add-sheet overlap with the nav): not reproduced at 375 px or 390 px; the sheet's own bottom button is a deliberate sticky "יצירת פריט". Not fixed.
- Items 2, 3: unchanged from §2b (names come from text; the flight "TLV" is demo data). Item 5 (what "היום" shows for an ended trip) is still your decision.
