# Implementation report: 1.5, the trip summary video

2026-12-24. On `qa` only: build `1.5-ae19e0e`, deploy `6b2cf8039c31e8607fef10c7`. Production is unchanged (`1.4-6552d8c4`).

## Commits
- `83eabdc` the feature, the tests, version 1.5
- `4a9eff0` the card takes a full row
- `ae19e0e` the two music tracks
- `9c0b76c` leaving the screen stops the build; no sentence card on a day without a photo

## What was built
- The card "יוצרים סרטון מהטיול" in "מבט לאחור", on an ended trip with at least 5 photos or videos from Bingo and the Daily Challenge.
- `src/summary-video.js` (rules), `src/summary-video-screen.js` and `.css` (screen and builder). In the existing app: the after-trip model and a few lines in `src/v5-app.js`.
- Older version pins in the tests were widened to accept 1.5.

## Library and size
Mediabunny 1.66.8 (MPL-2.0). It loads only on the tap, in its own file: 414 KB, 112 KB gzip, plus 2.6 KB of CSS. `index.html` does not reference it.

## Gate and checks
- `npm run check`: exit 0, including 15 tests in `tests/release-1-5.mjs`.
- `qa`: 16 of 16 files identical to the build; the three functions return 401 unsigned.

## Live run (QA trip "QA סרטון סיכום", desktop browser pane)
The trip ends on 25 December, so only the page's clock was moved forward. No trip data was changed.
- Card shown; the video code was not fetched before the tap.
- 30 s: 30.2 s, 1080x1920, H.264 + AAC, 16.9 MB, built in 13 s, 12 shots across all 10 days, no location tag in the file.
- 60 s: 59.7 s, 40.5 MB, built in 21 s, 24 shots (all the trip has).
- Cancel, the Back gesture and a simulated screen lock work.
- The pane cannot share files, so it showed "save only", as specified.

## Build time and size on phones
Not measured. No phone results yet.

## Music
Chosen by the Product Owner, both by Zane Little Music, CC0, plus "בלי מוזיקה" (still the default). Converted to AAC 128k, tags removed.

| In the app | Source file | Page | Shipped size |
|---|---|---|---|
| Apple Cider | `apple_cider.ogg`, first 62 s | https://opengameart.org/content/apple-cider | 1.0 MB |
| Apple Cider Juiced | `course_1_loop.wav` | https://opengameart.org/content/apple-cider-juiced | under 1 MB |

A track is fetched only when a video is built with it. If it does not arrive, the video is made silent and says so.

## Differences from the spec, and limits
- Place: the challenge's place, else the plan item covering the time, else the date only. The "night's city or hotel" step is left out: items have no city field, and hotel names are not written by default.
- Capture times use the destination's time zone for a short list of countries (Thailand included), else the phone's.
- Removing a photo in the preview does not pull in another one.
- One sentence per day, so a trip whose games were played on two days gets at most two cards. The QA trip gets one (its story sentence contains a name).
- 30 s picks 12 shots, 60 s up to 26.
- Offline, the message is on the "מה נכנס" screen. If the video code was never fetched, the tap shows the message instead of opening.

## Not checked
- Anything on a phone: build time, memory, Hebrew, share sheet, Instagram, "שמירה בטלפון".
- An undecodable iPhone video (covered by a unit test only).
- A place name from a plan item, live (unit test only: the QA trip has no timed items).
- How the music sounds; both tracks are present in the built videos (checked by signal level). Apple Cider opens quietly for about 20 seconds.
- The reload prompt after a failed load, offline behaviour, the mobile-data warning, the MediaRecorder fallback.
- The service worker fails to register in the desktop pane. The file is served with 200 and is unchanged since 1.4; check offline opening on a phone.

## Rollback
Restore deploy `6b2aead16b3705745aa902cd` (1.4). No data, rules or function changes to undo.

## Promotion to Production, 2026-12-26
- Approved by the Product Owner: "promote 1.5".
- Published the tested qa deploy `6b2f695b3e4e7648c7059b56` without a rebuild: build `1.5-49c48a70`.
- Rollback: 1.4.2 deploy `6b2e35c1deb0f636c002775c`.
- Checked: published deploy id matches; 16 of 16 files identical to qa; functions 401.
- Known gaps at promotion (from QA): no iPhone-filmed video was used in a build; the names line was seen in the browser only; this build was not run on Android.
- Open low findings: 2, 3 and 4.
