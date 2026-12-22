# QA results — Release 1.4 (האתגר היומי), round 1 (browser pane)

**Build:** `1.4-c15f1b55` (confirmed in אודות, 21 Dec 2026).
**Checklist:** `QA_PHONE_CHECKLIST_1_4.md`. **Scope of this round:** tests that can run without a phone. Camera, real location, offline and two-phone cases are left for the phone.
**Test trips used:** "QA אתגר יומי", "QA ציר זמן", "QA Test Trip" (QA trips only). תאילנד 2027, אתונה - יולי 2027, "הופעות ואירועים" and "טיול דמו · תאילנד" were not changed. Dates changed for the tests and restored at the end (see "Test data").

## Results by checklist number

| # | Result | Note |
|---|---|---|
| 1 | PASS | Card "האתגר היומי" with only "יוצרים אתגר" and "לא היום"; no instructions. |
| 2 | PASS | Ended trips ("QA אתגר יומי" with dates 10–19 Dec, "QA Test Trip" 1 Oct–1 Nov) show no card. |
| 3 | not run | Airplane mode: needs phone. |
| 4 | PASS | "לפי התכנית של היום" selected; list shows today's item "QA מלון תל אביב". |
| 5 | PASS | On a day with no plan item: plan option disabled, "אין היום פריט בתכנית שיש לו מקום", "לידנו עכשיו" selected. |
| 6 | not run | Allow location: needs phone. |
| 7 | PARTIAL (FAIL, minor) | Refused location: "לא קיבלנו גישה למיקום…" shown, nothing created. But the message says "אפשר לחפש לפי התכנית של היום" while that option is disabled on the day, so it points to something the user cannot pick. |
| 8 | not run | Coordinates in trip data: needs data check on dev side. |
| 9 | PASS | Offer: kind chip "גילוי", Hebrew title, task, place "Nushka - חנות בוטיק למארזים · 26 מ׳ · כדקה הליכה", "המקום נבדק ב-Google Maps", safety line. (The taste line is not on this challenge: it is not a taste task.) |
| 10 | PARTIAL | "איך מגיעים (Google Maps, הליכה)" link goes to walking directions for the named place (place_id). "Near me" needs phone. |
| 11 | not run | Kind-of-place: no area without results available. |
| 12 | PASS (Today card) | "לא היום" on the Today card before creating: confirm "לוותר על האתגר של היום? לא אפשר ליצור אתגר נוסף היום." → card "אין אתגר היום · מחר מחכה לכם אתגר חדש", no create button. The offer-level "לא היום" was not reached (no offer on that day without location). |
| 13 | PASS | "צילום תמונה", "צילום וידאו" shown; "ביצענו!" disabled until media. |
| 14–19 | not run | Camera, video, cellular upload, offline: phone only. |
| 20 | PASS | Games list: "האתגר היומי" is the first tile, subline "היום: ציידי המרקמים · 1 בוצעו". |
| 21 | PARTIAL | "האתגרים שביצענו" list shows the done item with day and kind. Full-screen media not checked (no camera). |
| 22 | PASS | After the trip ended, Today shows "מבט לאחור" with "האתגרים שביצענו · אתגר אחד"; the link opens the history. |
| 23–26 | not run | Two phones, midnight expiry, repeats, quota: phone or several days. |
| 27 | **FAIL** | On the home day ("משימת היערכות משפחתית, בבית") the card and screen show, but **creating fails when location is refused**: "לא קיבלנו גישה למיקום. אפשר לחפש לפי התכנית של היום." The home task needs no place and no location. Reproduced twice. Browser geolocation is denied in this pane (navigator.geolocation code 1), so the pane is in the "refused" state. Needs phone check with location allowed and refused. |
| 28, 29 | not run | Airport days: need flight dates on the day (scheduled for a later check). |
| 30 | not run | Quota and "לא היום" before creating on the home/airport day. |
| 31 | PARTIAL | Build shown correctly. Bingo opens (camera note shown). Imposter opens (setup shown, "יש משחק באמצע"). "21 שאלות" not opened. |

## Findings

1. **Item 27, home day cannot be created when location is refused (FAIL).** The home task has no place and needs no location, so the create should not depend on location. Suggested severity: High (the home day cannot be used at all without location). For the owner to set.
2. **Item 7, message points to a disabled option (minor).** On a day with no plan item, the location-refused message says to use "לפי התכנית של היום", which is disabled there. Suggested severity: Low.
3. **Rule conflict in the docs (question for owner, not a bug yet).** `IMPLEMENTATION_REPORT_1_4.md` says the home task is on the "day before the trip (start date minus one)" (line 23) and also "the day before the first flight day" (line 25). `QA_SUMMARY_FOR_QA_1_4.md` says "day before the first flight day", but calls 20 Dec the home day for a trip starting 21 Dec with a flight on 22 Dec. The build follows the trip-start reading (21 Dec ordinary day, 20 Dec home). Owner to confirm which rule is right. Tests used a setup where both readings agree (trip start 22 Dec, first flight 22 Dec).

## Test data

- "QA אתגר יומי": daily challenge created on 21 Dec (ordinary, accepted, not finished). A done item from 20 Dec is in its history. Dates restored to 21 Dec 2026 – 4 Jan 2027 (changed to 10–19 Dec, then 22 Dec – 4 Jan for tests).
- "QA ציר זמן": home challenge created for 21 Dec (stored). Dates restored to 1–10 Apr 2027.
- "QA Test Trip": challenge "ליד איפה" was not created. "לא היום" pressed for 21 Dec (no challenge). Dates restored to 1 Oct – 1 Nov 2026.
- "טיול דמו · תאילנד" (allowed QA trip): dates set to 22–26 Dec 2026 so that 21 Dec is its home day, for the phone check of item 27. **Restored to 18 Nov – 1 Dec 2026 (verified 18:10).**
- Browser pane: location denied; native confirm used by "לא היום" (accepted once to test the flow).

## Phone results

- Item 27, step 1 (Today card on "טיול דמו · תאילנד", phone): PASS.
- Item 27, step 2 (home frame on phone): PASS. Text, safety line and "יצירת האתגר" as expected.
- Item 27, step 3 (tap "יצירת האתגר" on phone): **FAIL**. The phone asks "רוצה להשתמש במיקום המכשיר שלך" (precise location; options "רק בזמן הביקור באתר", "לאפשר הפעם", "אף פעם לא לאפשר"). The home task should not ask for location at all. Confirms the browser finding (finding 1).
- Item 27, step 4 (tap "לאפשר הפעם" on phone): **FAIL**. Nothing created. The screen shows "לא הצלחנו לקבוע מיקום. נסו שוב, או חפשו לפי התכנית של היום." (red). Home task still fails even with location allowed once. Retry: see next line.
- Item 27, step 5 (retry "יצירת האתגר" on phone): created on the second try (phone report). The first two attempts failed with the location message. Created challenge's content (no place, no map button) still to be checked.
- Item 27, step 6 (phone, 18:02): this is the **offer** screen (not yet accepted), not the challenge page. It shows the "בבית" chip, but the screen does **not fit without scrolling**: the task, safety line and buttons are below the fold. Owner's expectation: it should fit the screen without scrolling. Logged as a layout finding (finding 4). Suggested severity: Medium, for the owner to set. The challenge page also does not fit one screen (18:04): steps 1–3 and the buttons are below the fold.
- Item 27, step 7 (phone, 18:03, scrolled down): PASS for the offer content. Safety line "עושים את זה בבית, יחד עם מבוגר." and "מה צריך: טלפון למצלמה, ומבוגר איתכם". No place and no map button. Buttons "מקבלים את האתגר" and "לא היום". Text "אתגר אחד ביום: בלי אתגר היום, מחר מחכה לכם אתגר חדש."

- Item 13 (phone, 18:04, accepted home challenge): PASS. "צילום תמונה" and "צילום וידאו" shown; "ביצענו!" disabled until media is added.
- Item 27 (challenge page, phone, 18:04): PASS for content. Step 1 "איפה: בבית", no place, no map. Step 2 "בהשגחת מבוגר…" and "עושים את זה בבית, יחד עם מבוגר." Accepted at 18:03.

- Item 14 (photo, phone): PASS.
- Item 15 (video, phone): PASS.
- Item 19 (done, phone, 18:06): PARTIAL. Winner animation plays; saved under done challenges. Checked in the browser (18:07, same account): Today card "האתגר של היום בוצע · מכינים כרטיס תאילנדי · מחר אתגר חדש" PASS. Done screen shows "ביצענו!", "בבית · יום שני, 21 בדצמבר · 18:05", "אתגר אחד בוצע", "מחר מחכה לכם אתגר חדש." PASS. **Deviation:** the count line says "אתגר אחד בוצע" and not "N בוצעו מתוך M ימים" as the checklist expects. Logged as a note for the owner (finding 5, Low).
- Item 21 (game page, phone, 18:07): PASS. Done challenge listed under "האתגרים שביצענו"; full-screen view checked by the phone tester.

## Round 1b (browser, 21 Dec, 18:10–18:30)

New QA trip **"QA אתגר יומי 2"** (Israel, 20–26 Dec 2026), created for this round (the trip list's "התחלת טיול חדש" created it directly). Flights: outbound "QA טיסה הלוך LY087" `TLV → BKK` on 20 Dec 10:00–14:00 (moved from 21 Dec); return "QA טיסה חזור LY084" `BKK → TLV` on 21 Dec 16:30–20:00. Today (21 Dec) is the last-flight day; the first flight day is 20 Dec.

- **Item 28 (first flight day):** PARTIAL. Card "משימה משפחתית בשדה התעופה" with the airport label "TLV" shows on the flight day (checked 18:14 on 21 Dec, with the outbound flight on that day). Creating it failed with "לא קיבלנו גישה למיקום…" (same defect as item 27). Not re-tested after moving the flight.
- **Item 29 (last flight day):** PARTIAL. Card "המשימה האחרונה: בשדה התעופה, לפני החזרה" with "BKK" shows on 21 Dec. Creating it failed with the same location message.
- **Item 3 (offline), simulated:** PASS in the browser. With the page's online state overridden to offline, "יוצרים אתגר" is disabled and the note "צריך חיבור לאינטרנט כדי ליצור את האתגר." appears. Simulated only; confirm on the phone (airplane mode).
- **Item 8 (coordinates):** PARTIAL. Local storage has no coordinates. The server data needs the dev team to check.
- **Item 23 (two devices):** NOT RUN. Creating is blocked by the location defect on airport days; needs an ordinary day.
- **Item 30 (quota, "לא היום"):** PARTIAL. The "לא היום" confirm text appears; the counter can't be read from the page.
- **Item 31 (regression):** PASS. Bingo, Imposter and "21 שאלות" all open.

**Finding 1 extended:** the location defect hits the home task (27) and both airport tasks (28, 29) too. The message appears and nothing is created.

## Round 1 status

- PASS: 1, 2, 4, 5, 9, 12 (Today card), 13, 14, 15, 19 (card and done text), 20, 21, 22.
- PARTIAL: 7 (minor message issue), 10 ("near me" not checked), 31 (Bingo and Imposter opened; 21 שאלות not opened).
- FAIL: 27 (home task asks for location and fails when location is refused or allowed once; created on the second attempt). See finding 1.
- Findings open: 1 (item 27 location, High suggested), 2 (item 7 message, Low), 3 (home-day rule in the docs, owner question), 4 (challenge and offer pages do not fit one screen, Medium suggested), 5 (done-screen count line, Low).
- Not run, need a later day or a setup: 3 (airplane mode), 6 (allow location on an ordinary day), 8 (coordinates check), 11 (kind-of-place), 16 (video over the limit), 17 (cellular), 18 (offline), 23 (two phones), 24 (midnight expiry), 25 (no repeats), 26 (quota), 28 and 29 (airport days), 30 (home/airport quota).
- Test data: all test trips are back to their documented dates. The challenges created during the tests remain in the data (QA אתגר יומי, QA ציר זמן, טיול דמו · תאילנד).

## Findings (phone)

5. **Done screen count line differs from the checklist (Low).** Item 19 expects "N בוצעו מתוך M ימים". The done screen shows "אתגר אחד בוצע" (no "מתוך M ימים"). The game page's history line does show "מתוך M ימים" on the other trip. Owner to decide whether the done screen should match the checklist.

4. **Challenge page does not fit one screen (phone, Android).** On the home challenge at 18:02 the title, text and "בבית" chip take the screen, and the task, safety line and buttons are below the fold. Owner's expectation: no scrolling. Check on other challenge types too.

## Not run (phone)

3, 6, 7 (allow path), 8, 11, 14–19, 21 (full screen), 23, 24, 25, 26, 27 (location allowed), 28, 29, 30. Phone steps will be sent one at a time per the rules.
