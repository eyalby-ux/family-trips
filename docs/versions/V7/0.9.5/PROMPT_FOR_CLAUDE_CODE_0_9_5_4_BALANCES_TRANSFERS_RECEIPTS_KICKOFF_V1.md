# Kickoff — Beta 0.9.5.4: participant balances, marking transfers as done, receipts (C6), and C19

This is an authorized kickoff. The Product Owner decided every point between 2026-12-01 and 2026-12-02, one
question at a time, on two design canvases ("יתרה בדף המשתתף" and "סימון העברה כבוצעה"). The record is the attached
`EXPENSE_TRACKING_0_9_5_2_DECISIONS_V1.md`: decisions 8–9 (receipts), 11 (balances), 12–17 (transfers) and 18 (C19).
Where that document says `0.9.5.3` for these, read `0.9.5.4`: the version was renumbered when QA round 3's
corrections became `0.9.5.3`.

This version reverses one of Phase 1's non-goals: the app now shows **who owes whom**, and lets people record that a
transfer was made. It still moves no money and connects to no payment service.

**Attached (from the planning project):**
- `EXPENSE_TRACKING_0_9_5_2_DECISIONS_V1.md`: decisions 1–19, with the defaults planning set.
- `MOCKUP_EXPENSE_0_9_5_4_V1.html`: seven phone frames exported from the canvas: the payer's page before and after
  marking, the marking sheet, a partial payment, the receiver's page, editing a transfer, and the משתתף view with
  balance bars. Build against them; if something in the code makes a detail unworkable, say so in your report
  instead of changing it quietly. Receipts and C19 have no frame: they are specified in words below.
- `MVP_DELIVERY_PLAN_CURRENT_STATE.md` (`V201`).

## 0. Before starting

- Copy this kickoff and its attachments into `docs/versions/V7/0.9.5/` and commit them, documentation only, before
  any code. Commit the attached `V201` plan to `docs/roadmap/MVP_DELIVERY_PLAN_CURRENT_STATE.md` in the same commit.
  The decisions document replaces the copy committed for `0.9.5.2`.
- Production runs `0.9.5.3-357b0767` (QA round 1 passed C15–C18; your promotion record `3da5322`, rollback to
  `0.9.5.2-552260d2`). Replacing it on `qa` with `0.9.5.4` is expected. `origin/version/V7` is at `9c395c5`; push
  only when the Product Owner tells you to.
- Checked by planning against the repository at `357b076` (read only; the commits since are documentation only):
  - `src/expenses.js`: `costEntries()` gives item prices `payerIds:[]`; `entryPeople()` falls back to the active
    participants when `forIds` is null; `personFigures()` counts item prices in each covered person's "עבור";
    `shareOf()` splits one entry; `rateOf()`/`toHome()` convert at the settings' rate and return `null` with no rate.
  - `SYNCED_COLLECTIONS` (`src/operational-data.js` ~53) drives sync and `clearAllTripContent()`
    (`src/cloud-store.js` ~190), which deletes every listed collection after `deleteAllAttachments()`.
  - `deleteAllAttachments()` (~167) sweeps `sources` records' `storagePath` and Bingo's `photoPath`s on game boards.
  - `uploadAttachment()`/`downloadAttachment()` (`getBytes`, never `getDownloadURL`)/`deleteAttachment()`
    (~317–340); `storage.rules` allows `trips/{tripId}/sources/{sourceId}/{fileName}` for the Owner and Editors;
    `firestore.rules` allows any trip subcollection (`match /{subcollection}/{docId}`), so a new collection needs no
    rules change.
  - Bingo's offline photo path (`src/v5-app.js` ~958–1069, `src/local-photos.js`, `shrinkImage()` in
    `src/image-utils.js`) is the pattern for an upload that waits for a connection.
  - `participantAssignments()` (`src/operational-data.js` ~662) counts expenses that name a participant, which
    blocks deleting them.
  - `transport-import-adapter.js` has no target for `amount`/`currency` (they fall into notes through
    `otherFields`); `activity-import-adapter.js` maps them to `details.amount`/`details.currency`.

## 1. Balances (decision 11)

- **One function in `src/expenses.js`** (a suggested name: `balances(entries, transfers, participants, trip)`), reusing
  `entryPeople()` and the equal shares of `0.9.5.2`. Per participant, in ₪:
  **balance = paid − share of expenses + transfers sent − transfers received.**
  - *paid*: their equal share of the amount of each entry they paid (as the משתתף view's "שולם").
  - *share of expenses*: their equal share of each entry **that has a payer** and covers them. Item prices with no
    payer are left out, so this figure can be lower than the person's "עבור" (which includes item prices). The card
    therefore says "חלק בהוצאות", not "עבור".
  - Amounts with no rate (entries or transfers) are left out and named, the same way the hero's "ללא שער" note does.
  - Balances add up to zero (within rounding). Treat an absolute balance under ₪0.05 as ₪0 (settled).
- **Suggested transfers:** the fewest transfers that settle everyone, computed from the unrounded balances: repeatedly
  match the largest debtor with the largest creditor for the smaller of the two amounts. Drop transfers under ₪0.05.
  Sample trip in the mockup: נועה → אייל ₪75, יוסי → דנה ₪75.
- Balances and suggestions recompute whenever expenses, transfers, participants or rates change; marked transfers
  stay as recorded. Overpaying flips the direction (נועה records ₪100 of ₪75: נועה +₪25, and a new suggestion
  אייל → נועה ₪25).
- Inactive participants who appear in any entry or transfer get a balance and can pay or receive; others don't.

## 2. Transfers: the record (decisions 12, 14)

- A new synced collection **`transfers`**, added to `SYNCED_COLLECTIONS` (so sync and "מחיקת נתוני הטיול" cover it).
  A record: `id`, `fromId`, `toId`, `amount` (a number > 0), `currency` (a code from the trip's currencies), `date`
  (`YYYY-MM-DD`), plus whatever timestamps and author fields expenses carry. `fromId` ≠ `toId`.
- **Not an expense:** a transfer never changes the trip total, any group, "שולם", "עבור", the Trip Center tile, or the
  item "עלויות" card.
- **Anyone with access** (the Owner and any Editor) can create, edit or delete any transfer, as with expenses.
- `participantAssignments()` counts transfers that name the participant, so they can be deactivated but not deleted.

## 3. The person page (decisions 11, 13, 15, 16; mockup frames 1–6)

- **A balance card** at the top of the person page, above "שולם" and "עבור":
  - Debtor (frame 1): terracotta, "יתרה", the tag "להעביר", the figure "−₪75", the line "על נועה להעביר ₪75 לאחרים".
  - Creditor (frame 5): green, the tag "לקבל", "+₪75", "לאייל מגיעים ₪75 מאחרים".
  - Settled (frame 3): neutral, the tag "מסודר", "₪0", "אין יתרה פתוחה".
  - The working line, showing only the terms that are not zero: "שולם ₪X − חלק בהוצאות ₪Y + הועבר ₪Z − התקבל ₪W =
    ₪B".
  - The suggested transfers that involve this person, under "יש להעביר" ("לאייל ₪75") or "יש לקבל" ("מנועה ₪75"),
    each with a button: **"סמנו כהועבר"** on the payer's page, **"סמנו כהתקבל"** on the receiver's page. Both open
    the same sheet for the same transfer.
  - Under the card, when anything is left out: "לא כולל מחירי פריטים ללא משלם: …" naming them, and the same for
    amounts with no rate.
- **The sheet** (frame 2), titled "סימון העברה": who to whom, fixed; **סכום** prefilled with the suggested amount in
  ₪ and editable (a partial payment leaves the rest suggested, frame 4); **מטבע**, ₪ by default, any of the trip's
  currencies (when it isn't ₪, show "≈ ₪55" under the amount at the settings' rate; changing the currency doesn't
  convert the typed number); **תאריך**, today; a line "העברה אינה הוצאה: עלות הטיול לא משתנה."; **שמירה** and
  **ביטול**. Validation: amount > 0.
- **"העברות"** on the person page, between the card and "שולם": one row per transfer that names this person
  ("לאייל" or "מנועה", the date, the amount in its currency), newest first, or "עדיין לא סומנו העברות." when there
  are none. Tapping a row opens the same sheet titled "עריכת העברה" with **מחיקה** inside (frame 6), as the expense
  form works today.
- The "ללא משלם" page (`expense-person` with id `none`) gets no balance card.
- Wording is neutral: the app doesn't know a participant's gender ("חלק בהוצאות", "שולם", "הועבר"; no
  "חלקה/חלקו").

## 4. The משתתף view (decision 17 as changed by C20; mockup frame 7)

The Product Owner replaced the balance tag of decision 17 with a balance bar (C20, from
`QA_SUGGESTIONS_LOG_V1.md`, 2026-12-02):
- **Each person row's bar becomes the balance bar.** A centre line marks ₪0. A person who is owed money gets a
  green bar from the centre to the **right**; a person who owes gets a terracotta bar from the centre to the
  **left**; a settled person shows the centre line only. Bar length = |balance| ÷ the largest |balance| among the
  rows, so the largest fills its half.
- **Under the bar**, the existing "שולם ₪X · עבור ₪Y" on one side and the balance in words on the other: "יש לקבל
  +₪25" (green), "יש להעביר −₪25" (terracotta) or "מסודר ₪0". Colour is never the only signal, and the row's
  accessible name includes the balance ("יתרה: יש להעביר ₪25").
- **The big figure on the row stays what the person paid**, as in `0.9.5.2`; only the bar changes meaning. The
  paid bar is removed.
- The "ללא משלם" row has no bar: its amount and "לא נכלל ביתרות".
- תחום and יום modes are unchanged.

## 5. C6 — a receipt on each expense (decisions 8, 9)

- **Where:** a "קבלה" row in the expense form, after "עבור מי" and before "שמירה". Two buttons, "צילום" (camera
  capture) and "קובץ" (an image or a PDF). Once attached: a thumbnail (a PDF shows a document icon and its name) that
  opens full size, and "החלפה" / "הסרה". A small receipt icon on the expense's rows (dashboard and person page)
  shows that one exists.
- **Storage:** `trips/{tripId}/sources/{expenseId}/{fileName}` through the existing `uploadAttachment()` path: no
  `storage.rules` change and no Firebase deployment. Store the path (and content type and file name) on the expense.
  Shrink photos with `shrinkImage()` as Bingo does; PDFs go up as they are. Show and open with `downloadAttachment()`
  (`getBytes`), never `getDownloadURL()`.
- **One receipt per expense:** adding another replaces it, and the old object is deleted.
- **Offline:** as Bingo photos: keep the file on the device (`local-photos.js`), save the expense at once, upload when
  there is a connection, and mark it pending until then. A pending receipt is shown from the device copy.
- **Deleting:** removing the receipt, or deleting the expense, deletes the object. `deleteAllAttachments()` also
  sweeps every expense's receipt path, so "מחיקת נתוני הטיול" leaves nothing behind (the full-account delete in
  `admin-delete-account.mjs` already removes the whole prefix; confirm it in your report).

## 6. C19 — Smart Import's Transport price into the price field (decision 18)

- In `transport-import-adapter.js`, map `amount` and `currency` to `details.amount` and `details.currency`, the way
  `activity-import-adapter.js` does (including how it treats an explicit "0" and an empty price), and stop repeating
  them in notes. The review screen shows the price like an Activity's.
- Items imported before this version are not migrated; their price stays in notes.
- With a price, an imported rail, ferry or rental-car item now shows its מחיר row, "מחיר הפריט" in its "עלויות" card,
  counts in עלות הטיול, and appears under "ללא משלם".

## 7. Quality gate and deployment

Add `tests/beta-0-9-5-4.mjs`, registered in `package.json`:
- Balances: the mockup's sample trip (+75, +75, −75, −75); item prices with no payer and no-rate amounts left out;
  balances sum to zero; the ₪0.05 settled threshold; an inactive participant who paid.
- Suggested transfers: the sample's two; three creditors and one debtor; nothing when everyone is settled.
- Transfers: a full one settles both people; a partial one leaves the rest suggested; an overpayment flips the
  direction; a THB transfer counted at the rate; a no-rate transfer left out; the trip total unchanged; a participant
  with a transfer can't be deleted; erase removes transfers.
- Receipts: upload path; replace deletes the old object; deleting the expense deletes the receipt; erase sweeps it;
  the offline pending flow (with the storage calls stubbed).
- C19: a rail booking with amount and currency fills `details.amount`/`details.currency` and leaves them out of
  notes; one with no price leaves both empty.
- Renders: the person page as debtor, creditor and settled; the sheet; the משתתף view with balance bars (owed, owing,
  settled, and the largest filling its half).

Run the full gate (`npm run check`, the full suite, the production build) and deploy to `qa` as
**`0.9.5.4-<build-hash>`**. **Don't promote it to Production.** Write the implementation report, a QA brief and a
short summary for planning in `docs/versions/V7/0.9.5/`.

## 8. Report back

- Commits and the build identifier.
- What was built for each of sections 1–6, and every new Hebrew string (the Product Owner reviews copy in QA).
- Where the balance and suggestion code lives, and how it reuses the `0.9.5.2` shares.
- Anything in the mockup or this prompt that didn't fit the code.
- The QA data the next round needs on the demo trip and the 45-day trip: balances that need two or more transfers,
  a partial transfer, a transfer in THB, an expense with a receipt (photo and PDF), and a Smart-Imported train with a
  price. The Editor role is still untested for lack of a second account; say which checks need it.
