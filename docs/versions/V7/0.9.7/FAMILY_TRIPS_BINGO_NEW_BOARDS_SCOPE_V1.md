# בינגו לפי מקום — new boards and saved boards — scope (`0.9.7`)

**Document revision:** `V1` · 2026-12-05 · Status: **scoped; lists approved; open question decided; canvas approved; kickoff written
2026-12-05 together with סיפור בהמשכים (`PROMPT_FOR_CLAUDE_CODE_0_9_7_STORY_AND_BINGO_BOARDS_KICKOFF_V1.md`).**
Decided by the Product Owner one question at a time (2026-12-05); every answer is the recommended option.

## Why

Today each of Bingo's 9 places (שדה תעופה, מטוס, חוף, עיר, מלון, בדרכים, מסעדות, טבע, גן חיות) has exactly 16 things
to find (`BINGO_THEMES` in `src/bingo.js`), so a participant has one board per place. "איפוס" deletes the photos and
reshuffles the same 16. The Product Owner wants to finish a board, keep it, and start another one at the same place
with different things to find (for example the airport on the way out, and again on the way home).

## Checked read-only in the repository (`fa3804d`)

- Each place's `spots` is a hand-written list of 16 (`pool(key, labels)`, ids `airport-1` … `airport-16`), all
  following the Product Owner's "no people" rule.
- A board lives in the Bingo game document at `game.boards[theme][participantId] = {layout, found}`; `ensureBoard()`
  creates it, `dropBoard()` removes it (the reset).
- Photo paths are `trips/{tripId}/sources/bingo_{theme}_{participantId}/{spotId}.jpg`
  (`bingoPhotoLocation()`), so a second board at the same place would overwrite the first board's photos unless the
  path includes the board.
- `deleteAllAttachments()` (`src/cloud-store.js`) sweeps `photoPath`s on `boards` only; saved boards must be swept too.

## Decisions

1. **Bigger built-in lists:** about **48 things per place** instead of 16 (three full boards), hand-written, the same
   "no people" rule, no AI; they work offline. A new board picks 16 that this participant hasn't had recently.
2. **Per participant:** "לוח חדש" sits on each participant's own board for a place, like "איפוס". Others keep playing.
3. **Any time, and the old board is kept:** "לוח חדש" works at any point; the current board, finished or not, is kept
   with its photos under **"לוחות קודמים"** (date, place, 9/16 or 16/16, "בינגו!" when full), to look at, not to play.
   "איפוס" stays for a fresh start that deletes the photos; a saved board can also be deleted from the list.
4. **Planning drafts the new lists; the Product Owner reviews them** on a canvas, one place at a time, before the
   kickoff (32 new things for each of the 9 places, about 290).
5. **In `0.9.7`, together with סיפור בהמשכים:** one build and one QA round for both game upgrades.

## Planning defaults (not asked; confirm on the mockup)

- **Ids:** the existing 16 keep their ids (`airport-1` … `airport-16`); new ones continue (`airport-17` …
  `airport-48`), so current boards and photos stay valid. No migration.
- **Picking 16:** prefer things this participant has never had at this place; then the least recently used. The
  first board for a place can come from all 48.
- **Photo paths include the board,** e.g. `…/sources/bingo_{theme}_{participantId}_{boardId}/{spotId}.jpg`, for new
  boards only; the current board keeps its path.
- **Saved boards** live beside the current one (e.g. `game.savedBoards[theme][participantId] = [{id, startedAt,
  savedAt, layout, found}]`, newest first). Deleting a saved board asks first and deletes its photos; the trip erase
  and the account delete sweep saved boards' photos too.
- **"לוח חדש" needs no confirmation** (nothing is lost); "איפוס" keeps its existing confirmation.
- **Where "לוחות קודמים" shows:** under the board for that place and participant, collapsed when empty.
- **Size:** boards are stored in the one Bingo game document; the developer should check the document stays well
  under Firestore's 1 MB limit with many saved boards (a found entry holds only a path and flags), and say if a cap
  is needed.

## Still open

1. **Resolved 2026-12-05:** the new item lists, 32 per place, approved by the Product Owner unchanged
   (`BINGO_NEW_ITEMS_DRAFT_V1.md`; the three existing items that show a person stay).
2. **Resolved 2026-12-05 (Product Owner):** no family-wide view; "לוחות קודמים" shows per participant only, under
   their own board for the place.

## Next

1. ~~Draft the 32 new things for each place~~ Done and approved, 2026-12-05.
2. ~~The design canvas~~ Drawn 2026-12-05 (frames 7–9 of "0.9.7 · סיפור בהמשכים + בינגו לוח חדש",
   https://claude.ai/artifact/Nuno6zuA4dnWe5FaotDjjt); approved 2026-12-05.
3. The `0.9.7` kickoff (סיפור בהמשכים + Bingo new boards), after `0.9.6` smart 21 שאלות.
