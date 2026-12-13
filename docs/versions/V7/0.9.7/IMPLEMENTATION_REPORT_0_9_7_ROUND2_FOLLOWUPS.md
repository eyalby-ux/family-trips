# Beta 0.9.7 — round 2 response (build `0.9.7-b0004bd7`, qa only)

Round 2 results: `QA_RESULTS_0_9_7_ROUND2_V1.md` (tested on `0.9.7-db19b598`): everything PASS except finding 1.

## Finding 1 (Medium) — no way to name or rename a saved story → fixed
On a saved story's page a **pencil icon sits beside the title** ("סיפור בלי שם" or the current title). Tapping it replaces the heading with the same title field the end screen has ("שם לסיפור (לא חובה)", up to 60 characters, focused) and a "שמירה" button. The title is saved as it is typed (on leaving the field), "שמירה" closes the field and the list shows the new name. Clearing the field brings back "סיפור בלי שם". Leaving the screen closes the field. The rename rule itself (`renameStory`) already existed and is unchanged. Test S5/S9 pin the screens and the wiring.

## PO request (arrived during round 2 follow-up) — no sync note online, only offline
"No need for the cloud update note at the top each time, just silently update; the jumpiness is annoying. Only in offline mode, there should be a note that we are in offline."
- Online, the "שינוי אחד ממתין לסנכרון" strip is **gone entirely** (this replaces the floating variant of `db19b598`, which still flashed over the header). Saving is silent.
- Offline, the "אופליין — …" strip stays as before, in the page, with the number of changes waiting.
- Measured on the live build: the tick step's confirm button stayed at the same position on every tick/untick and the strip never appeared; going offline shows the strip, back online clears it.
- App-wide: packing, tasks, shopping, Trivia, Bingo and every other save no longer touch the layout.

## PO request — earlier stories folded by default
"סיפורים קודמים (N)" on the story game page is a heading with a chevron, **folded by default** (the count shows, no rows); tapping it unfolds the list, tapping again folds it. It stays open while moving in and out of a story, and starts folded again after a reload. With no stories there is nothing to fold: the heading and the "עוד אין סיפורים שמורים…" line show as before. Verified live with two stories.

## Unchanged / still open
- Missing-story report (A11): not reproduced, waiting for QA's details (see round 1 follow-ups). In round 2 the story was saved and listed (R2-3), no loss seen.
- C (games-list label): PO decision pending. B1/B8, A4 and A2 online start not yet tested by QA.
