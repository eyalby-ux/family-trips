# Planning summary — Release 1.1 (short)

- **Scope delivered:** the 14 approved HMI items (H1, H2a, H2b, H3 and M1–M10) and the security commit `2d4fcbc`. Nothing from the after-the-trip list.
- **State:** qa runs `1.1-defcf425`; Production still `1.0-a0e1432d`; nothing pushed.
- **Gate:** `npm run check` green; 15 new tests; live file check 11/11.
- **Needs a human:** the phone checklist (`QA_PHONE_CHECKLIST_1_1.md`), including the carried-over uninvited-account check.
- **Decisions open:** what "היום" shows for an ended trip; whether any legacy unmigrated trips remain (decides if the Blobs fallback can go); when to push.
- **Next (1.2):** real-trip acceptance next week; the Thailand trip starts 7 Jan 2027.
- **1.2 addendum:** legacy Blobs fallback removed (`7b8b62d`, qa `1.2-7b8b62d5`, pushed). Risk: a trip never synced to Firestore now fails Smart Import/games with a clear message.
