# סיפור בהמשכים with trip words — scope (`0.9.7`)

**Document revision:** `V1` · 2026-12-05 · Status: **scoped; decisions taken; open questions 1–3 decided 2026-12-05; canvas approved; kickoff written 2026-12-05 (`PROMPT_FOR_CLAUDE_CODE_0_9_7_STORY_AND_BINGO_BOARDS_KICKOFF_V1.md`).**
Decided by the Product Owner one question at a time (2026-12-05).

## Why

סיפור בהמשכים is the last built-in game that is still a free-form text card. The family tells a story together, one
part each in turn. The upgrade: **on each turn the app gives the player a few words connected to the trip, which
they must fit into their part of the story.**

## Decisions

1. **The words come from the trip, by AI.** One AI call per game builds a pool of about 60 short Hebrew words and
   phrases: places, foods, animals and culture at the destination; the trip's own hotels and activities, shortened
   ("מקלט פילים", "רכבת לילה"); and general travel words (מזוודה, דרכון, מפה). Like Trivia, it uses one of the
   shared 10 daily AI calls. The last pool is kept on the trip, so a new game can start offline.
2. **Words per turn: chosen before the game**, 2, 3, 4 or 5 (default 3), the same for every turn of that game.
3. **The story is told out loud, and can be saved.** Each player tells their part and taps "סיימתי — לתור הבא".
   Before that they may type or dictate (microphone) a sentence or two; everything written is joined into the
   story, saved with the game's date under "סיפורים קודמים" (like ניחוש הרגעים's past games).
4. **No winner; one family count of the words used** (changed 2026-12-05 by the Product Owner: "there is no winner in
   the ongoing story"). The turn's words are chips; the family taps the ones the player really used. The ticks add
   up to one shared count ("יחד עד עכשיו: 14 מילים"); the end celebrates everyone together ("22 מילים נכנסו לסיפור,
   מתוך 36 שקיבלתם", the shared celebration animation). No per-player points or winner.
5. **Open-ended.** Every active participant plays; turns keep going until anyone taps "סיום הסיפור". No participant
   picker and no round count.
6. **No timer.** A turn ends when the player taps "סיימתי".
7. **Version `0.9.7`.** The Product Owner put both remaining games before the Smart Packing List: `0.9.6` smart 21
   שאלות, `0.9.7` this game, `0.9.8` Smart Packing List.

## Planning defaults (not asked; confirm on the mockup)

- **Turn order:** random for the first lap, then the same order repeats (Pantomime's `actorOrder` pattern).
- **The turn screen:** "התור של נועה", the words as large chips, the optional text box with a microphone (the same
  input as 21 שאלות), "סיימתי — לתור הבא". After "סיימתי": "סמנו את המילים שנכנסו" with the chips to tick, then the
  phone passes on. The first turn reads "פותחים את הסיפור"; the running family count is a small line.
- **No repeats in a game:** words are drawn from the pool without repeating; when fewer than one turn's words are
  left, offer "מילים חדשות" (one more AI call) or "להתחיל את המאגר מחדש". Recently used words are remembered per trip
  (capped, like Trivia's `askedQuestions`) and sent to the next build so new pools differ.
- **The end ("סיום הסיפור"):** the family's total of words used out of those dealt, with the shared celebration; the
  written story (if any) as one text, with an optional title; saved to "סיפורים קודמים" (date, players, the total,
  the story).
- **Resume:** a story in progress is saved on the trip and resumes after closing the app; starting a new one asks to
  abandon it.
- **Offline:** with a saved pool, the game plays offline; with no pool yet, "צריך חיבור כדי לבנות מילים".
- **Server:** a new `generate_story_words` kind in `game-content.mjs`, using `tripContextForGames()` (destination,
  hotel and activity titles; nothing private), same structured output, quota and audit as Trivia and Pantomime.
- **The game stays the built-in סיפור בהמשכים game** (same id), now interactive.

## Still open

1. **Resolved 2026-12-05 (Product Owner):** a player can swap one word per turn ("החלפת מילה"), from the pool.
2. **Resolved 2026-12-05:** yes, an optional opening line for the first turn, made in the same AI call as the words (no
   extra cost); offline, the one saved with the pool.
3. **Resolved 2026-12-05:** a saved story can be copied ("העתקה") and shared through the phone's share sheet ("שיתוף"),
   text only.
4. The exact copy (reviewed in QA).

## Next

1. ~~A design canvas~~ Drawn 2026-12-05: "0.9.7 · סיפור בהמשכים + בינגו לוח חדש"
   (https://claude.ai/artifact/Nuno6zuA4dnWe5FaotDjjt), frames 1–6 (game page, first turn, ticking, a later turn, the
   end, a saved story); approved by the Product Owner 2026-12-05.
2. The `0.9.7` kickoff, after `0.9.6` smart 21 שאלות. **`0.9.7` also carries Bingo's new and saved boards**
   (`FAMILY_TRIPS_BINGO_NEW_BOARDS_SCOPE_V1.md`, 2026-12-05): one build and one QA round for both.
