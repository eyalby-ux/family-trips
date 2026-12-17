# QA phone checklist — Release 1.1

Build to test: **qa** (`https://qa--familytripz.netlify.app`), the page title reads **Family Trips · 1.1**. Open "אודות" in Settings and confirm the build id starts with `1.1-`.
Do **not** use Production for this list (1.1 is not promoted).
Use the QA Test Trip. One short step per line; the expected result follows the arrow. Write PASS / FAIL (and what you saw) next to each line. Rows marked **Account** need a second Google account that is **not** invited.

Before you start, install the qa page to the home screen if you did in 1.0, and open it once with a connection so the app is cached.

## 1. Offline games, played to the end
Turn on airplane mode after the page has loaded.

| # | Step | Expected |
|---|---|---|
| 1.1 | Bingo: open, pick a place, play until someone gets bingo | Works with no connection; the board and marks survive leaving and coming back |
| 1.2 | Pantomime: play every round to the final screen | Last card, then the end screen; no spinner, no error |
| 1.3 | ניחוש הרגעים: play to the end | Final score screen |
| 1.4 | 21 שאלות, mode "משתתף עונה": play to the end | Questions work offline; the game finishes |
| 1.5 | סיפור בהמשכים: play to the end | Story ends normally |
| 1.6 | המתחזה, started from a **saved list**: play to the end | The reveal screen shows; no "0 of 20 words" |

## 2. המתחזה resumed on a second device
| # | Step | Expected |
|---|---|---|
| 2.1 | Start a המתחזה game on phone A, leave it mid-game | — |
| 2.2 | Open the same trip on phone B | The game can be resumed from where it stopped |

## 3. סיפור בהמשכים: no repeated word
| 3.1 | Play one story from start to finish, watching the words offered | No word comes back twice in the same game |

## 4. Bingo: 48 things per place, 10 boards
| 4.1 | Open Bingo for a place and deal several boards | Each board is 16 things; things not yet dealt come first, then the least recently dealt, so the 48 rotate before any repeats |
| 4.2 | As one participant, save boards for the same place until the limit | Up to 10 saved boards per participant per place are kept; the next one is refused with a message (the cap is 10 per participant per place, 120 per trip) |

## 5. Cold start with no connection
| 5.1 | Close the app completely, turn on airplane mode, open it | The trip opens with its data |
| 5.2 | Open a document (a PDF and a photo) | Both open |

## 6. Two phones, one of them offline
| 6.1 | Phone A: airplane mode on. Add an item (e.g. a task "בדיקת 1.1") | Saved on phone A |
| 6.2 | Phone A: airplane mode off | The item appears on phone B within a minute or so, with no duplicate |

## 7. A failed AI call gives the quota back
This cannot be produced safely from a phone. A real server-side failure needs the AI service to fail, and I will not break the functions on purpose. What was checked instead: the refund path is covered by the automated tests (`tests/beta-0-9-9.mjs` runs the 21-questions path with a model error and checks that a refund is issued; `refundCounterIn` never goes below zero) and the failure screen says "המכסה היומית שלכם לא נוצלה בניסיון הזה".
What you **can** do on the phone: start "הצעות ציוד", switch to airplane mode right after tapping, and confirm the failure screen shows. That call never reaches the server, so it proves the screen, not the refund.

## 8. Carried from 1.0 — an uninvited account is turned away
| 8.1 | Private/incognito window, sign in with a Google account that is **not** invited | A refusal screen; no trip, no data |

## 9. Items from the security commit (links and the 21-questions ceiling)
| 9.1 | Open an item with a "אתר" / "מיקום" link | The link opens |
| 9.2 | A task with a link, and a source link on a document | They open |
| 9.3 | In "מזכיר לי" tap the Spotify and YouTube links | They open |
| 9.4 | Trivia: tap "קרא עוד" | Opens |
| 9.5 | Tap a phone number (`tel:`) | The dialer opens |
| 9.6 | Preview a receipt and a photo | Both preview |
| 9.7 | Play one full "21 שאלות" game, and note the "remaining games" count before and after | The count goes down by exactly one |

## 10. New in 1.1 (things I could not see on a real phone)
| 10.1 | Today and Tasks: tap just beside a tick box (not on it) | The task is ticked, the edit page does **not** open |
| 10.2 | Packing: the same | Same |
| 10.3 | Smart Import a document: on the review screen scroll the page | The approve / save / later / reject row stays at the bottom, above the menu |
| 10.4 | Same screen | "כל המידע והראיות" is closed until you open it |
| 10.5 | Open "מזכיר לי" and "ניחוש הרגעים" | A closed "איך משחקים" row; opening it shows the rules |
| 10.6 | Open a document with a very long name | The name wraps onto lines; nothing is cut |
| 10.7 | Open a Hebrew note that contains English words | The English reads in its natural direction |
| 10.8 | The document viewer (open a PDF) | It opens; the pane I used could not render PDFs, so this is a gap in my own check |
| 10.9 | Play one round of any game that has an in-play screen (Imposter, Bingo, Pantomime, Trivia…) | Layout is fine on the phone (not seen in my own check) |

## Housekeeping
The throwaway trip "QA rules check (delete me)" was already deleted during 1.0; nothing to remove for 1.1. If you create a test item for 6.1, delete it afterwards.

## 11. Added in 1.2 (build `1.2-`)
| 11.1 | With a connection, open the real trip and run one Smart Import (or any AI game) | Works, no "הטיול לא נמצא בשרת" message |
| 11.2 | Create a new trip with a connection, wait a few seconds, then use Smart Import in it | Works |
| 11.3 | Create a trip in airplane mode, reconnect, wait for sync, then use Smart Import | Works once synced; if you try before it syncs you may see "הטיול לא נמצא בשרת" (expected) |

## 12. Added with build `1.2-d555648d`
| 10.11 | Open an insurance item that offers "קישור לפריטים נוספים"; tap beside a tick | The row toggles; nothing else opens |
| 10.12 | Add a document and tap the processing choices | Each row is easy to hit with a thumb |
| 10.13 | Edit a participant | The checkbox reads "בטיול" |

## 13. Added with build `1.2-95c13019`
| 13.1 | On Wi-Fi, open the real trip and leave the app open for a couple of minutes | The documents download in the background |
| 13.2 | Then airplane mode: open a PDF you never opened on this phone | It opens |
| 13.3 | Airplane mode: open a photo document | It shows |
| 13.4 | With a non-invited account (re-run of 8.1) | The refusal screen with a sign-out button |
