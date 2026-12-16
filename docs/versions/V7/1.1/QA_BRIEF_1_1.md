# QA brief — Release 1.1

**What you are testing:** the qa site, build id starting `1.1-` (currently `1.1-defcf425`). Production is untouched.
**What changed:** only fixes. Bigger tick boxes, a Smart Import review screen that keeps its buttons in view, long game rules folded away, wrapped file names, five Add tiles on one row, a few Hebrew wordings, and a security update (link filtering, a daily cap per account on "21 שאלות", a stricter trip check).
**What to do:** run `QA_PHONE_CHECKLIST_1_1.md` on a real phone. Sections 1–8 are the real-phone checks from the plan; section 9 is the security commit; section 10 is what I could not see myself.
**Report:** PASS/FAIL per line, with what you saw for any FAIL.
**Known limits:** step 7 (failed AI call gives quota back) cannot be produced safely; the checklist says what was checked instead. Step 8 needs a second Google account that is not invited.
**Do not:** use Production, or add family email addresses to anything in the repo.

**Update (1.2):** the qa build is now `1.2-7b8b62d5`. One extra change: Smart Import and games now refuse a trip the server does not have (the old Blobs fallback was removed). Run section 11 of the checklist.
