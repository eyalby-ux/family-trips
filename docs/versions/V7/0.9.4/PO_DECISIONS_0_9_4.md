# 0.9.4 — PO decisions and live test log (QA agent)

## 2026-11-21
- Brief received: `docs/versions/V7/0.9.4/QA_LIVE_TEST_REMAINING_V1.md` (repo, untracked, not committed at receipt). Build under test: `0.9.4-cbc99515` on qa. Production runs `0.9.3.3-5cf52fda`; not to be touched or promoted.
- Test order: as in the brief, one step at a time. Step 1 proposed: build check and QA-trip state (leftover unfinished writing session: resume or abandon).
- Item 1 (concurrent writing) needs two or more real phones; to be scheduled with the PO.
- Build check (PO, 2026-11-21 16:21, screenshot): Settings → אודות shows "Beta 0.9.4 · בנייה 0.9.4-cbc99515". PASS (build confirmed on qa).
- Open: QA-trip leftover writing session (resume or abandon): not yet chosen by the PO.
- Leftover session resumed ("המשך כתיבה", PO, 2026-11-21 17:23). Picker (screenshot): "מי מחזיק/ה בטלפון?" with Eyal 1/3, Paula 0/3, Amit 0/3, Daniel 0/3, Dafna/Ofri 0/3 (count of the one leftover sentence by Eyal). Layout: panel appears cropped at the left edge in the screenshot; to confirm whether it is the crop or the layout. Verdict on the count not stated yet.
- Picker layout (PO, 2026-11-21 17:24): the left-edge cut in the screenshot is a crop from taking the screenshot, not the layout. Closed.
- Writing step (Daniel, one sentence, live counter and "הבא" range) (PO, 2026-11-21 17:25): "behave as expected". PASS for the writing step (counter, range gate). Item 2 (keyboard and caret, one-thumb reach, RTL) still to run on the phone.
- Item 2, writing on the phone with the keyboard open (keyboard and caret stable while the counter updates; one-thumb reach; PO, 2026-11-21 17:27): "pass". PASS for the writing screen. Not yet covered: the turn-start screen buttons (נכון! / דילוג), no-horizontal-scroll check on the setup rows and manual-team list, the screen lock for 20 s, and the winner animation twice.
- Change request P94-P1 (PO, 2026-11-21 17:32): when the timer reaches zero, the game plays a sound and the phone vibrates. Planning; not built on 0.9.4-cbc99515. Scope to confirm with the PO: timeout only, or also the 10-second warning if any.
- P94-P1 scope (PO, 2026-11-21 17:36): only when the time ends (timeout at 0:00). No warning sounds.
- Change request P94-P2 (PO, 2026-11-21 17:38), from the history card of a finished game (screenshot: "קבוצה ב ניצחה", 14:16, "15 משפטים נכתבו"): (a) play a finished game again; (b) view the sentences of a finished game. Planning; not built on 0.9.4-cbc99515. Open question for the PO: does "play again" reuse the saved sentences, or start a new writing round.
- P94-P2 scope (PO, 2026-11-21 17:39): "play again" reuses the saved sentences of the finished game.
- Item 2, turn-start screen: scoreboard and נכון! / דילוג comfortable to hit with one thumb (PO, 2026-11-21 17:39): "pass". PASS. Still open under item 2: no-horizontal-scroll check on the setup rows and manual-team list, the 20-second screen lock mid-turn, the winner animation run twice.
- PO decision (2026-11-21 17:41): fix P94-P1 and P94-P2 now; the 20-second screen lock and the horizontal-scroll check move to the next round; the developer creates a game ready to play with sentences on the QA trip for the next round. Handoff written: /home/claude/phase94/QA_RESULTS_0_9_4_ROUND1.md.
