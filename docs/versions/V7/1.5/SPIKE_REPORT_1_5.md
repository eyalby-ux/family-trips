# 1.5 summary video: spike report (24 December 2026)

Scope: `FAMILY_TRIPS_SUMMARY_VIDEO_SCOPE_V1.md`, "לבדוק לפני ה־kickoff". Report only: no app code changed, nothing on qa or Production.
Test page for the phone checks: https://spike15--familytripz.netlify.app (own alias, static page, files stay on the phone).

## Owner decision after the spike started (24 December)
"The pictures will be taken from the Daily Challenge / Bingo games for the first version, without the need that the user will choose pictures."
- **Version 1 has no phone gallery.** Media comes only from Bingo and the Daily Challenge, picked by the app.
- Scope items that fall away: the "מהגלריה בטלפון" source, Exif reading and location matching from gallery photos, the "מחוץ לטיול" mark, acceptance tests 3 and 4. The card appears only with at least 5 game photos or videos.
- Assumed to stay: the preview where a photo or sentence can be removed (optional, not a required step). Sentences from the games are unchanged.

| # | Check | Status |
|---|---|---|
| 1 | Capture time in game data | **Pass** (code reading) |
| 2 | Sentences are stored | **Pass** (code reading) |
| 3 | What the gallery passes (time, location) | **Not needed:** no gallery in version 1 |
| 4 | 30 s build: time, memory, size | **Desktop pass**; waiting for the phones |
| 5 | Hebrew on canvas | **Desktop pass**, one cosmetic note; waiting for the phones |
| 6 | Instagram from the share sheet | **Waiting for the phones** |
| 7 | Music with a licence | **Candidates found**; the owner listens and picks |
| 8 | An iPhone challenge video on the family's Android phone (scope V3) | **No thumbnail is saved** (code reading); decoding waits for the Android phone |
| 9 | Isolation | **Pass** (build measured) |

## 1. Capture time
- Bingo: `board.found[spot].foundAt` (ISO). A retake keeps the first time. Saved boards keep their `found`.
- Daily Challenge: `media.v` is set to `Date.now()` when the photo or video is attached; the entry also has `date` and `doneAt`.
- Storage `timeCreated` is not needed. It would be wrong for photos taken offline.

## 2. Sentences
- ניחוש הרגעים: each finished game keeps `sentences:[{id,text,authorId}]` and `playedAt` in `game.sessions`, with no cap. A replayed game repeats the same sentences, so de-duplicate by text.
- סיפור בהמשכים: up to 30 stories with `date`, `title`, `parts[]` (the typed or dictated text of each turn, up to 500 characters). A story can have no text at all. A part is not one sentence: split on punctuation to get "up to about 12 words".
- No change to the games is needed.

## 4. Build (desktop Chromium only, not a phone)
30 s, 1080×1920, 30 fps, H.264 6 Mbps + AAC, Mediabunny 1.66.8: **about 10 s, 17.5 MB**, with and without a 2 s clip from a video. Wake Lock available. The JS memory figure the browser reports (about 25 MB) does not include image and video memory, so it says nothing about a phone running out of memory. Sharing files is not available in this browser.

## 5. Hebrew
Right to left, Heebo, wrapping by words, numbers and `LY087` in place. An English phrase can break across two lines ("Good / night Bangkok"); the build should keep a run of English words together.

## 9. Isolation
With the library behind a button-triggered `import()`: it lands in its own file (584 KB, **153 KB gzip**). `index.html` does not reference it; the start file and `v5-app` grow by under 0.2 KB. Importing only the MP4/MOV readers should make it smaller (not measured). The service worker does not precache it, which is fine because the card needs a connection. **Build note:** an app left open across a deploy will ask for an old file name; catch the failed import and offer a reload.
Today of a running trip is unaffected if the card is only added to the after-trip model (`src/today-after-trip.js`).

## 8. No saved thumbnail
A challenge's media record holds only `type, path, pending, v, seconds, size`, and the history shows a camera icon for a video. So an unreadable video has no saved still: unless the phone can pull a frame itself (the test page now reports `stillFrame`), it is skipped. Saving a small still when a video is attached would cover videos filmed from then on, including the whole trip, but it changes the Daily Challenge, which the scope says 1.5 does not touch. Decision for the owner.

## 7. Music candidates (CC0: no credit needed)
| Track | Author | Page |
|---|---|---|
| Feel good island (also offered as OGA-BY) | Brandon75689 | https://opengameart.org/content/feel-good-island |
| Apple Cider | Zane Little Music | https://opengameart.org/content/apple-cider |
| Happy Adventure (Loop) | TinyWorlds | https://opengameart.org/content/happy-adventure-loop |

The licence shown on each page was checked on 24 December. Nobody has listened to them and nothing was downloaded. The licence is what the uploader declared. Whether Instagram's matching flags any of them is unknown. Kevin MacLeod is CC BY (a credit line with every share); FreePD appears to have closed.

## Risks seen for the build
- **A video filmed on an iPhone (HEVC) may not decode on an Android phone**, and each family phone can build from everyone's challenge videos. The test page reports `codec` and `decodes` for each picked video. The build needs a fallback: skip it, or use a still frame.
- Time: the gate is QA clean by 4 January 2027. The phone checks should come back by 26 December, before the kickoff.
