# 1.4.2 — phone checklist

qa: https://qa--familytripz.netlify.app (version 1.4.2). Use a QA trip only; "QA אריזה" already has a test link (https://example.com/checkin) on both flights.

1. Add a flight for tomorrow with a check-in link and a booking number. Today shows the button under it.
2. Add a flight for today with a link. Today shows the button on the flight card.
3. Timeline, "יום": the button is on the flight; tapping the rest of the row opens the details.
4. Flight details: address, button, booking number.
5. Tap the button: the site opens in a new tab and the app stays where it was.
6. Tap "העתקה" and paste in another app (iPhone and Android).
7. Airplane mode: the button is greyed, "צריך חיבור לאינטרנט".
8. Second phone: the link appears after sync.
9. Type an `http://` address: it is refused.
10. A flight without a link and a hotel look as before.
11. Smart Import a confirmation that contains a check-in link, and one that does not (the field stays empty).
