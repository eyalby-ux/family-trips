# Addendum to the 1.0 kickoff — Bingo "מטוס" labels (section 5)

The Product Owner reviewed the original 16 things of Bingo's "מטוס" place on 2026-12-16 and changed three of them. Use
the labels exactly as written here. **Keep the ids**, so current boards and their photos stay valid. Only the labels
change.

| Id | Today | New label |
|---|---|---|
| `plane-7` | כרית צוואר | סלפי מצחיק עם נוסע לא מהמשפחה שהסכים |
| `plane-8` | מתחת לכיסא | כפיל שלי |
| `plane-14` | כוס עם שתייה | שלט השירותים פנוי/תפוס |

The other 13 originals stay as they are: חלון עגול, כנף המטוס, עננים מבחוץ, מגש אוכל, חגורת בטיחות, כרטיס הוראות
בטיחות, אונייה בים, מסך בידור, אי קטן בים, כפתור קריאה לדיילת, מנורת קריאה, סלפי עם דייל/ת, and שלט
יציאת חירום. The 32 approved in `0.9.7` (`plane-17`…`plane-48`) don't change.

- "כפיל שלי" ("someone on the plane who looks like me") and "סלפי מצחיק עם נוסע לא מהמשפחה שהסכים" show a person. The
  Product Owner chose them, like the kept "סלפי עם דייל/ת", so the "no people" rule for new items doesn't apply to
  them. The second one says the passenger agreed: keep that wording.
- A board that already shows one of the three old labels shows the new label for that id. A photo already taken for
  that id stays.
- In `tests/release-1-0.mjs`, check the three labels and that the ids are unchanged.
