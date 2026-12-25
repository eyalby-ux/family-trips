# 1.4.2 — flight check-in: handoff to QA

## Where it is
- qa: https://qa--familytripz.netlify.app, build `1.4.2-3c600c22`, deploy `6b2e35c1deb0f636c002775c`.
- Code: `dev/1-4-2-flight-checkin` on GitHub. Also merged into `version/V7` (1.5); 1.5 is not on qa.
- Production: 1.4.1. Deadline for 1.4.2 is 3 January 2027. Only the Product Owner promotes.
- Rollback: restore deploy `6b2e2758a36593a1417b474a` (1.4.1).

## Read first
In this folder: `IMPLEMENTATION_REPORT_1_4_2.md`, `QA_PHONE_CHECKLIST_1_4_2.md`, screenshots `01`–`05`.
Scope: `PROMPT_FOR_CLAUDE_CODE_1_4_2_FLIGHT_CHECKIN_KICKOFF_V1.md`. Design: https://claude.ai/artifact/BgBAhxarM5mHA3dFrQoqEt

## Rules
- Test on QA trips only. Never test on or change "תאילנד 2027" or "אתונה - יולי 2027".
- qa and Production share the same data.
- No family email addresses in the repo; crop the top bar from screenshots.

## Test data
Trip "QA אריזה" (10–17 January 2027): flight LY081 on 10 January 13:00 (link `https://example.com/checkin`, booking number `ABC123`, long airline name) and flight LY082 on 17 January 09:00 (same link, no booking number).

## What to check
| Where | Expected |
|---|---|
| Today, day before the first flight (9 January) | button inside the countdown card |
| Today, day before a flight during the trip (16 January) | button under "הבא בתור" |
| Today, flight day | button on the flight card, booking number with "העתקה" |
| Timeline, "יום" | compact button on the flight; the rest of the row opens details |
| Flight details | address, button, booking number |
| Add, edit, review forms | `http://`, `javascript:` and plain text refused, typed values kept; a bare address gets `https://`; clearing the field removes the button |
| Offline | button disabled, "צריך חיבור לאינטרנט" |
| No link, or not a flight | looks as in 1.4.1 |
| Smart Import | fills the link only when the source shows it |

## Not verified by development
- Copying: the browser pane denies clipboard access, so only the failure message was seen.
- Opening a real airline link.
- Smart Import with a real confirmation, with and without a link.
- Sync to a second phone; iPhone and Android.

## Intended behaviour that may look like a fault
- The day before, a flight that is not the next item gets its own card (or block in the countdown), with its time and name.
- Every flight today with a link gets the button, not only the next one.
- On the flight day the button is below the card's action row.
- Week and trip views of the Timeline have no button.

## Tip for date simulation
Do not add or edit items while the browser date is shifted, and reload afterwards. Development saw a Firestore "update time in the future" warning after a simulated date.
