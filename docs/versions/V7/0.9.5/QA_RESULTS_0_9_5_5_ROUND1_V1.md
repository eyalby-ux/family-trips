# QA results: Beta 0.9.5.5 (Expense Phase 2), Round 1

- Build: `0.9.5.5-a5b002a9` on `qa`
- Round status: **closed by PO on 2026-12-05**
- Production: `0.9.5.4-ab73044d` (unchanged; promotion of 0.9.5.5 is the PO's decision)

## Results

| Check | Result | Notes |
|---|---|---|
| Price fields on Flight, Hotel, Insurance, Restaurant, Activity | PASS | Earlier steps in this round (PO verdicts). |
| Optional payer ("מי שילם (לא חובה)") | PASS | A price with no payer stays under "ללא משלם" and outside balances. |
| Hotel stay total | PASS | Total entered as the stay price. Nightly line ("≈ THB 800 ללילה") not seen; PO: not important, no finding. |
| Smart Import: insurance premium vs coverage (step 6) | PASS | Direct Insurance policy 1595783600 filled price **129 ש"ח** (premium total), not the $5,000,000 sum insured. Payer boxes empty. |
| Phone check, 0.9.5.5 price fields and payer | PASS | PO verdict on the phone. |
| Smart Import: flight booking (step 7) | PASS | PO decision. No screenshot in the QA chat; record rests on the PO's verdict. |
| Smart Import: hotel voucher (Chatrium, 559506702) | Finding, Medium, not fixed now | The form read a hotel-paid child fee (THB 1,000, "payable directly at the hotel") as the booking price. Logged in `QA_SUGGESTIONS_LOG_V1.md`. |

## Decisions recorded

- Multi-leg flights: the booking total goes on the first leg only (PO decision).
- Hotel nightly line: not required (PO).

## Not done by QA

- Push of the 0.9.5.5 commits to `origin/version/V7`: QA does not run git in the checkout. The developer or PO pushes.
- Promotion to Production: PO's decision only.
