# Planning summary — Beta 0.9.7 (short)

**Delivered:** סיפור בהמשכים with trip words (frames 1–6) and Bingo new and saved boards (frames 7–9), one build, on **qa only** as `0.9.7-10643d77`. Not promoted, not pushed. Production is still `0.9.6-dbbed853`. Gate green (`npm run check`, new suite `tests/beta-0-9-7.mjs`, 24 tests).

**Server:** one new kind `generate_story_words` in `familytrips-game-content`; it spends **one call of the shared 10 a day** (not the 21 שאלות allowance) and is refused without a destination before any quota is spent. Verified live (real call: 64 words from the QA trip). Functions answer 401 unsigned.

**Caps chosen:** saved Bingo boards 10 per participant per place and 120 per trip (refuse, never silently delete); saved stories 30 (oldest dropped); recent words 120; pool ≤80 words. **Measured:** Bingo document at the caps 528 KB (one saved board ≈ 4 KB); story data at the caps 346 KB; limit 1 MB.

**Decisions to confirm (details in `IMPLEMENTATION_REPORT_0_9_7.md`):**
1. Empty board + "לוח חדש" is not saved, only re-dealt.
2. Saved stories drop the oldest at 30 instead of refusing.
3. Two extra confirmations: "סיום הסיפור", and ending a game before any turn.
4. The microphone helper was not moved into a shared one (0.9.6 source pins); the story has a small twin using the same `speechSupported`/`SPEECH_LANG`.
5. Version bumped to 0.9.7; older version pins and three "other games untouched / 16 spots / label" pins were updated on purpose.

**QA data touched:** the QA trip had no destination, so I added "תאילנד" (needed for any game build). **QA needs:** phone with mic and camera, second device or Editor, airplane mode (`QA_BRIEF_0_9_7.md`).
