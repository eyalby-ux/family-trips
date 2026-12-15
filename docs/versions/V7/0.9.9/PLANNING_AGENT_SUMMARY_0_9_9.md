# Planning summary — 0.9.9 "הצעות ציוד" (for the planning assistant)

**State:** built, full gate green, deployed to QA as `0.9.9-4c253992` (commits `3629f28` docs, `4c25399` code). Not pushed, not promoted.

**What it does:** a card on the Packing page asks the model (one of the shared 10 daily calls) for 12 packing ideas from destination, dates, people (name + role), hotels/activities, the current list and the rejected history. The family reviews cards: approve (with per-person fan-out for "each"), edit, reject; "אישור הכול (N)". Nothing is saved until approved.

**Quota:** reserve-then-refund. A failed model call is given back (so the failure screen's "not used" is true); an empty answer counts.

**Real batch on QA:** 12 suggestions, 4 "each", 8 "shared", no "one" (QA participants have no child role). Worth a QA trip with a role like "בת 4".

**Deviations to review:** entry is a card; "נסו שוב"; quantity "(7)" stripped when matching duplicates; dates sent; people behind p1..pN refs; the manual form's duplicate check relaxed for unchanged names (siblings share a name); marker before the name; a used-up day shows the server's message instead of "not used".

**Open:** the QA trip kept 9 approved items and 1 rejection from the live run; real server-side refund and the gate-without-destination screen were covered by tests, not live; second-device sync not checked yet.
