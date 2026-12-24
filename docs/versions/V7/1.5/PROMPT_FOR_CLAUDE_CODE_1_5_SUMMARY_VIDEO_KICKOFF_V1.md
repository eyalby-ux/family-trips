# Kickoff for the Development Agent — Release 1.5: סרטון סיכום הטיול (the trip summary video)

**Date:** 2026-12-24
**From:** the planning assistant, for the Product Owner (Eyal)
**Base:** `version/V7`. GitHub is at `ae4518f`. Your local `74605fa` (the spike report update: no thumbnail saved, check 8) is **not pushed yet**; push it with this work. Production runs `1.4-6552d8c4` (deploy `6b2aead16b3705745aa902cd`).
**Version:** `1.5`
**Gate (Product Owner, Q1):** promoted only if QA is **clean by 4 January 2027**. Otherwise the Thailand trip (from 7 January) stays on `1.4`, and `1.5` goes up after the return. The card is only useful from 26 January, so waiting loses nothing. **Nothing else goes into `1.5`.**
**Scope:** `FAMILY_TRIPS_SUMMARY_VIDEO_SCOPE_V1.md` (**V4**, Hebrew), decisions Q1–Q11. Read it in full: it is the spec. This kickoff adds the build rules and what changed after the spike.
**Spike:** `docs/versions/V7/1.5/SPIKE_REPORT_1_5.md` (yours). Its findings are the starting point.

## 1. What it is

On a trip that has ended, `1.3`'s "מבט לאחור" gets a card, **"יוצרים סרטון מהטיול"**. It builds, **on the phone**, a vertical MP4 of 30 seconds (default) or 60 seconds:
- photos and short video clips from **Bingo and the Daily Challenge only**, chosen automatically (Q9);
- sentences the family wrote in ניחוש הרגעים and סיפור בהמשכים;
- arranged by day and place.

The family previews it, builds it, then shares it through the phone's share sheet or saves it to the phone.

## 2. Ground rules (the flight is close)

- **Nothing outside the after-trip screen changes.**
  - Today of a trip in progress or upcoming, Bingo, the Daily Challenge, ניחוש הרגעים and סיפור בהמשכים behave exactly as in `1.4`.
  - Add the card only to the after-trip model (`src/today-after-trip.js`, per the spike).
  - A regression test pins today's Today views, the same way `tests/release-1-3.mjs` locks `todayView()`.
- **No change to the games or their data** (Q11 rules out saving stills or converting videos).
- **The video library loads only on the button tap.**
  - Use a dynamic `import()`, as measured in the spike: its own file, about 153 KB gzip, not referenced from `index.html`.
  - Import only the parts you use (the MP4/MOV readers and the MP4 writer), and report the size.
  - **A failed import** (an app left open across a deploy asks for an old file name): catch it and show "גרסה חדשה של האפליקציה זמינה" with a reload button.
- **Built in the browser.** No photo, video or sentence is sent to a server or an AI for this. No new function, no new AI call, no quota use.
- **No storage of the result** (Q6). No `storage.rules` or `firestore.rules` change.
- There is **no on/off switch**, as in `1.4`; rollback is a deploy restore of `1.4` (`6b2aead16b3705745aa902cd`).
- Deploy to `qa` only. The Product Owner promotes, and you push only when told.
- No family emails anywhere.
- Test only on QA trips. **Never on תאילנד 2027 or אתונה - יולי 2027.**

## 3. Inputs, from the spike

- **Bingo:** each found cell with a photo, from `board.found[spot]`. Use `foundAt` for the time; a retake keeps the first time. Saved boards keep their `found`. Download with `getBytes()` (`downloadAttachment()` in `src/cloud-store.js`), never `getDownloadURL()`. A photo still waiting to upload on this phone is used from the device copy.
- **Daily Challenge:** each challenge done, with its `media`. Use `media.v`, else `doneAt`, for the time, and `date` for the day. The place is the one saved with the challenge.
- **ניחוש הרגעים:** `game.sessions[].sentences[{id,text,authorId}]`, with `playedAt`. **De-duplicate by text**, because a replayed game repeats sentences. Never show who wrote a sentence.
- **סיפור בהמשכים:** up to 30 stories, each with `date`, `title` and `parts[]`.
  - A part isn't one sentence: split on punctuation to get one whole sentence of up to about 12 words, or use the title.
  - Skip a story with no text.
- **Only text the family wrote.** No AI or app text (challenge tasks, trivia, pantomime words).

## 4. The flow (scope §"זרימת המשתמש")

1. **The card:** shown in "מבט לאחור" only when there are at least **5 photos or videos** from the two games.
2. **"מה נכנס":** two sources, each with its count and both ticked:
   - "מהמשחקים", chosen automatically;
   - "משפטים שכתבתם".
3. **Length:** "30 שניות", ticked by default, or "דקה".
4. **The preview stays as specified (Q10):**
   - a strip in order, split by day, with the sentence cards in place;
   - remove a photo or sentence;
   - "משפט אחר" swaps a sentence for another from the same day;
   - mark the opening photo;
   - fix a caption ("לא נכון? בחרו מקום");
   - "להציג שמות" is off by default;
   - a sentence containing an exact participant name is marked "יש כאן שם" and is not chosen by default.
5. **Build:** "יוצרים את הסרטון", a progress percentage, "ביטול", and Wake Lock where it is supported. Leaving the screen stops the build.
6. **Done:** the video plays, with "שיתוף", "שמירה בטלפון" and "יצירה מחדש".
   - **Before the first share, once:** "בסרטון יש תמונות של ילדים ומשפטים שכתבתם. כדאי לבדוק אותו לפני שמשתפים ברשת פתוחה".
   - Use `navigator.share({files})` only after `navigator.canShare({files})`. If file sharing isn't available, show only "שמירה בטלפון" with "שמרו את הסרטון ושתפו אותו מהגלריה".
   - The saved file is named `FamilyTrips-<trip>-<year>.mp4`.

## 5. Selection and arrangement (scope §"סידור לפי יום ומקום")

- **Order:** sort by capture time, in the destination's time zone, and group by trip day. A day with no photo isn't shown.
- **Place, in this order:**
  1. the challenge's own place;
  2. a plan item whose time range covers the capture time;
  3. that night's city or hotel;
  4. the date only.

  Write no hotel name by default (privacy).
- **30 s:** about 12–15 shots. At least one per day; challenge photos first, then marked ones, then the rest; near-identical shots within the same minute count once.
  **60 s:** about 25–30 shots.
- **Sentences:** 3–4 for 30 s, 6–8 for 60 s. At most one per day, spread across the trip, short ones first, on the day the game was played.
- **Video clips:** 2–4 seconds from the middle, without sound.

## 6. The video (scope §"פורמט הסרטון")

- **Format:** 1080×1920, 30 fps, H.264 at about 6 Mbps with AAC, in an MP4.
  - The spike measured Mediabunny 1.66.8 on a desktop: a 30 s video in about 10 s, 17.5 MB.
  - Fall back to `MediaRecorder` on `canvas.captureStream()` only where WebCodecs is missing. Check with `isTypeSupported`. If the result would be WebM, say so on the share step.
  - With neither: "הטלפון הזה לא יכול ליצור סרטון. אפשר לנסות בטלפון אחר במשפחה".
- **Structure:**
  - the opening (2 s): the trip name and its dates;
  - a day caption, for example "יום 3 · קו לאנטה";
  - each shot about 2 s, with a slow Ken Burns move;
  - sentence cards (about 3 s): the sentence in quotation marks, centred, over a blurred, darkened shot from the same day, with no author;
  - the end (3 s): the counts (days, challenges, Bingo cells) and a small "נוצר ב־FamilyTrips", no link (Q7).
- **Safe area:**
  - text only between the top 14% and the bottom 35% of the frame;
  - a sentence card fits about 950×980;
  - at most 3 lines, with the font shrinking to a minimum of about 56 px, then the sentence is left out;
  - wrap at words.
- **Hebrew:**
  - `ctx.direction="rtl"`, in the app font, after `document.fonts.load`;
  - measure with `measureText`;
  - **keep a run of English words together on one line** (spike: "Good / night Bangkok" broke across two lines);
  - numbers and codes such as `LY087` stay in place.
- **Music (Q4):** 2 or 3 tracks shipped with the app, plus "בלי מוזיקה". The spike found three CC0 candidates (Feel good island, Apple Cider, Happy Adventure). **The Product Owner listens and picks** before QA. Until then, build with "בלי מוזיקה" and a placeholder list. Record each track's source page and licence in the report.
- **Performance and memory:**
  - one image at a time, scaled with `createImageBitmap` to 1080 on the long side;
  - `close()` each image after use;
  - decode only the chosen 2–4 s of a video;
  - at most 40 shots and 60 s;
  - after an out-of-memory failure, offer "ננסה 30 שניות".
- **Offline and mobile data:**
  - offline, the card says "צריך חיבור לאינטרנט כדי להוריד את התמונות", and photos still on this phone are used;
  - before a download over 50 MB on mobile data: "ההורדה כ־NMB. עדיף Wi‑Fi" with "ממשיכים בכל זאת".

## 7. iPhone videos on Android (Q11 and the spike)

- **The main fix is outside the app:** before the trip, every family iPhone is set to Settings › Camera › Formats › **"Most Compatible"**. Videos are then filmed in H.264, which every phone reads. Add this line to your QA checklist and to the pre-flight list in your summary.
- **The safety net:**
  - before building, check each chosen challenge video (`VideoDecoder.isConfigSupported()` or a short trial decode);
  - if it can't be decoded, try to pull one frame (the spike's `stillFrame`) and use it as a photo, with the same move and caption;
  - if no frame is available, skip the video, and the build carries on;
  - mark the item in the preview: "יוצג כתמונה", or "לא ייכנס בטלפון הזה · בטלפון שצילם אותו הסרטון ייכנס".
- **No thumbnail is saved today** (spike check 8), and 1.5 does not add one.

## 8. Phone checks still open from the spike

Checks 4 (a 30 s build: time, memory, size), 5 (Hebrew) and 6 (Instagram from the share sheet) passed on a desktop only. Get the phone results from `https://spike15--familytripz.netlify.app` on the family's iPhone and Android phone, **by 26 December**.

If a phone result changes anything (memory limits, WebM on Android, Instagram not offered), tell the Product Owner before you build around it.

## 9. Quality gate

- Version `1.5`; `tests/release-1-5.mjs`, added to `npm test`; older version pins widened as before.
- **Tests for:**
  - the selection rules (per day, challenge first, near-duplicates, 12–15 / 25–30);
  - sentence choice (one per day, de-duplicated, name detection, no AI text, story splitting);
  - safe-area wrapping, including an English run kept together;
  - the undecodable-video fallback;
  - the card appearing only on an ended trip with at least 5 items;
  - the library not loaded before the tap;
  - **the regression** on the in-progress and upcoming Today views.
- `npm run check` exits 0. After the deploy to `qa`: files identical, functions return 401 when unsigned.
- Remember `1.4`'s two traps: no linked `node_modules`, and LF line endings for the tests.
- **A live run on a QA trip dated in the past**, with at least 10 Bingo photos, 3 challenges (one with a video) and a ניחוש הרגעים game and a story. Do not use the real trips. Restore any dates you change.

## 10. What to hand back

1. `IMPLEMENTATION_REPORT_1_5.md`, covering:
   - the commits;
   - the library and its chunk size;
   - the build time and size you measured on the phones;
   - the music choices with their licences;
   - what you couldn't check;
   - the rollback.
2. `QA_PHONE_CHECKLIST_1_5.md`, built from scope acceptance tests 1, 2, 2א and 5–14. Replace 3–4 with the automatic-selection check. Add the "Most Compatible" setting.
3. A short summary for the planning assistant: the build id, the commits, what's open, and whether the 4 January gate looks reachable.
