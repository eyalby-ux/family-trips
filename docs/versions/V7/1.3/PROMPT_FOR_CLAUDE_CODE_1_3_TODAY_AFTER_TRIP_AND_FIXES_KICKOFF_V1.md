# Kickoff for the Development Agent — Release 1.3: Today after the trip, plus fixes

**Date:** 2026-12-17
**From:** the planning assistant, for the Product Owner (Eyal)
**Base:** `version/V7` at `b29332c`. Production runs `1.2-b8409409` (deploy `6b2449f39864f6ea8f970ba3`).
**Version:** `1.3`
**Deadline:** promoted to Production by **31 December 2026**, so the pre-flight checks before the Thailand trip (from 7 January 2027) run on 1.3. If QA isn't clean by 31 December, the trip stays on 1.2, and 1.3 waits on `qa` until after the trip. This is the Product Owner's rule.
**Scope decisions:** `FAMILY_TRIPS_TODAY_AFTER_TRIP_SCOPE_V1.md` (Today after the trip), plus the Product Owner's decisions of 2026-12-17 in §1.
**Mockup:** `MOCKUP_TODAY_AFTER_TRIP_1_3_V1.html` (frame "נבחר"). Its names, amounts and dates are examples.

## 1. What 1.3 contains (Product Owner, 2026-12-17)

| Part | What | Section |
|---|---|---|
| A | Code-review findings 4–9: **propose first**, fix only what the Product Owner approves | §3 |
| B | The two QA leftovers from 1.2: the "איך משחקים" row on ניחוש הרגעים, and the המתחזה reveal-card text size | §4 |
| C | The design-review Low items L1–L10 from `HMI_CRITIQUE_1_1.md` | §5 |
| D | **Today after the trip** (the one new behaviour) | §6 |
| — | Housekeeping: remove the test account's Google address from `docs/versions/V7/1.2/QA_RESULTS_1_2_ROUND1_V1.md` (write "the test account") | — |

**Not in 1.3:** the larger Medium items M11–M16, and anything not listed above.

## 2. Ground rules (because the trip is close)

- **A trip that hasn't ended must look and behave exactly as it does in 1.2.** Today, Timeline and everything else, for both a trip in progress and an upcoming trip. A test pins this (§8).
- Every part works offline, from the data already on the device.
- No change to the data model, the database rules or the functions, except for an approved Part A item.
- Commit each part separately, so any one of them can be left out if it isn't ready by 31 December.
- Deploy to `qa` only. The Product Owner promotes, and you push only when the Product Owner says "push it".
- No family email addresses in code, tests, docs or commits.

## 3. Part A — code-review findings 4–9 (propose, then fix)

The six findings not fixed in 1.1 are in `REVIEW.md` (`C:\Projects\FamilyTrips\FAMILY_TRIPS_ALPHA_0_6_3_DETERMINISTIC_ENV_RESET\REVIEW.md`), summarised in `SECURITY_FIXES_HANDOFF.md`:

| # | Finding |
|---|---|
| 4 | SSRF range gaps |
| 5 | TIFF decompression bomb (no size check before decoding) |
| 6 | No CSP and no `frame-ancestors` |
| 7 | Prompt-injection hardening |
| 8 | No Storage size or type limits |
| 9 | Admin-delete input validation |

**Do this first, before any other part:**
1. For each finding, send the Product Owner:
   - the risk in one plain sentence;
   - the fix;
   - its size (S/M/L);
   - **its risk to the trip** (what could break);
   - your recommendation: before the trip, or after.
2. Wait for the approved list. Work on B, C and D in the meantime.
3. A CSP (#6), if approved, goes out as **Report-Only** in 1.3. It is enforced only after the trip.
4. A Storage rule (#8), if approved, must not refuse any file type or size that the trip's existing documents use. Check this against the trip data, read-only.

## 4. Part B — the two QA leftovers

1. **ניחוש הרגעים, "איך משחקים":** the rules are folded behind a closed "איך משחקים" row on **every** game page, whatever the length of the text. Your report says ניחוש הרגעים's text is under the 200-character cutoff. Drop the cutoff for game pages, or pick another way to get the same result.
2. **המתחזה reveal card:** the role line "אתם המתחזה · הרמז" / "המילה שלכם" and the word or hint itself are clearly bigger on a 390 px phone. Propose sizes, for example a word of 40 px or more. **The 0.9.8 rule stays:** the imposter's screen and a player's screen look identical from across the table: same sizes, colours, layout and button. A long word or hint wraps and is never cut.

## 5. Part C — Low items L1–L10 (`HMI_CRITIQUE_1_1.md`)

| # | Fix |
|---|---|
| L1 | Join lists with the Hebrew comma "," instead of the Arabic "،" (`v5-app.js` 621, 812, 2263, 2662, 2926, 2969). Update the tests that pin the strings |
| L2 | Timeline trip overview: text at least 13 px, the "+3" in the week grid included; the stay chips get a 44 px tap area |
| L3 | Documents filter chips: show that the row scrolls (a fade at the cut edge, or wrapping) |
| L4 | Settings: the row "מחיקה" reads "מחיקת הטיול" |
| L5 | אודות: already gained the documents counter in 1.2. Mark it done, unless you propose one more line in your report |
| L6 | Expenses participant page: the empty states say what to do next. Propose the text in the report, gender-neutral |
| L7 | Smart Import, while analysing: hide the disabled "המשך" button. Replace "אין צורך לסגור את המסך" with "אפשר להמתין כאן" everywhere it appears (Smart Import, Trivia, Pantomime) |
| L8 | Shopping: one spelling on the screen. Use the spelling the HMI report proposes and apply it everywhere |
| L9 | Games list: a distinct icon per game, from the icon set the app already uses. Show the eight in the report before you commit |
| L10 | Timeline first screen. This one changes what the family sees on the trip, so **propose it only**: a screenshot of today's screen and of your proposal. Build it only if the Product Owner approves; otherwise it moves to after the trip |

The HMI report's own before/after wording wins over the examples here. Where it has none, propose the wording in your report.

## 6. Part D — Today after the trip

Build it exactly as `FAMILY_TRIPS_TODAY_AFTER_TRIP_SCOPE_V1.md` decides, using the mockup's frame "נבחר".

**When it shows:** the open trip has an end date, and today is after that end date. It shows always, with no time limit. A trip without an end date is unchanged.

**From the top:**
1. **Header:**
   - "ברוכים השבים מ{היעד}". Use the trip's destination; where the trip has several destination countries, use its name or the first one.
   - How long ago it ended: "הטיול הסתיים אתמול" for 1 day, "לפני N ימים" from 2 days. Use the singular/plural forms the app already uses.
   - The dates, the number of days, and the number of participants marked "בטיול".
2. **"נשארו N דברים לסגור"**, where N counts only the rows below that apply:
   - **להתחשבן:** shown when the open balance isn't zero. It lists who pays whom, from the existing balances logic (`0.9.5.4`), at most 2 lines and then "+N". The total is on the chip. A tap opens the balances screen, where transfers are marked as done.
   - **הוצאות בלי קבלה:** the number of expenses with no receipt, shown when it's 1 or more. A tap opens the expenses list, filtered to them if the list can filter. If it can't, the plain list is fine; say which in the report.
   - **משימות פתוחות:** the number of open tasks, shown when it's 1 or more. A tap opens Tasks.
   - When nothing is left: one line, "הכול סגור", in place of the whole section.
3. **"מבט לאחור":**
   - the number of hotels and flights, and the trip's expenses total in the home currency (₪);
   - links to the saved Bingo boards and the saved stories, each with its count.

   Show only what the app already stores. If it doesn't record "bingo!" wins, show just the board count. A part with nothing in it is left out: no stories means no stories link.
4. **The next-trip card:** shown when the user has another trip that hasn't ended. Pick the one with the nearest start date. The card reads "הטיול הבא · בעוד N ימים" (or "מתקיים עכשיו" if it has already started), with its name and "מעבר לטיול". A tap switches to that trip. **The app never switches by itself.**

**Confirmed defaults (Product Owner, 2026-12-17):**
- Nothing is deleted, archived or locked; the finished trip stays fully editable.
- The counts come only from data the app already has.
- A part that doesn't apply is left out.

**Tests and checks:**
- Test with a **QA trip whose dates are in the past**. Make one, or change the dates of a QA trip. **Never use תאילנד 2027.**
- Check every state:
  - all three rows to close;
  - "הכול סגור";
  - no expenses at all;
  - no saved stories or Bingo boards;
  - one other trip upcoming, one in progress, and none;
  - "אתמול" vs "לפני N ימים".

The text is gender-neutral throughout. Hebrew with English names inside displays the right way round (1.1's bidi fix).

## 7. Quality gate

- Version `1.3`; `tests/release-1-3.mjs`, added to `npm test`; widen the older version pins as before.
- **The regression test from §2:** Today for a trip in progress and for an upcoming trip renders exactly as in 1.2.
- `npm run check` exits 0. Then `verify-site.mjs` on `qa`: files identical to the build, functions return 401 when unsigned.
- Screenshots at 390 px: each state in §6, Part B before and after, and L2, L3, L7 and L9.

## 8. What to hand back

1. **First:** the Part A proposal (§3). Wait for the Product Owner's list.
2. `IMPLEMENTATION_REPORT_1_3.md`, covering:
   - the commits per part;
   - what was approved and left out;
   - the wording you chose (L6, L8);
   - the L10 proposal;
   - what you could not check;
   - the rollback to `1.2-b8409409` (deploy `6b2449f39864f6ea8f970ba3`).
3. `QA_PHONE_CHECKLIST_1_3.md`, one short step per line with the expected result:
   - each Part D state, on a QA trip with past dates;
   - the regression check on a trip in progress and an upcoming one;
   - Parts B and C;
   - the approved Part A items;
   - Today after the trip in airplane mode.
4. A short summary for the planning assistant: the build id, the commits, and what's open.

## 9. After 1.3 is promoted

The pre-flight checks in `FAMILY_TRIPS_RELEASE_1_0_TO_1_2_SCOPE_V1.md` ("Before the flight") run on 1.3 instead of 1.2:
1. every family phone updates online;
2. תאילנד 2027 is opened on Wi-Fi until אודות shows all documents saved;
3. in airplane mode, a PDF never opened on that phone and a photo both open;
4. an uninvited account sees the refusal screen;
5. one Editor runs a Smart Import.
