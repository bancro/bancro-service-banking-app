# Journal Creation & Frequent Postings — 7 December 2026

- [x] Both posting routes use shared native forms/cards, consistent icons, responsive debit/credit panels and a live balance summary.
- [x] Shared validation checks permission, valid lookup choices, business date, field lengths, positive currency-precision amounts and exact balanced minor-unit totals. Single-account rules populate accounts; rule changes clear stale amounts; rule line limits are enforced.
- [x] Duplicate submits are blocked; queued responses do not claim a posted transaction. Rejected inputs remain available; network/server/timeout uncertainty blocks repeat posting and directs users to review the journal.
- [x] Production build, app/spec lint, HTML/styles and 34 focused tests pass. The initial stylesheet import/lint failures were corrected and all gates rerun.
- [x] Eight actual local lookup/fixture checks passed. In-app browser verified unbalanced disabled state, 0.10+0.20=0.30 balance, row addition/removal, rule auto-selection, clearing, Cancel and 390 px layout without overflow. Screenshots 274–277 saved.
- [x] Disposable accounting rule removed and its absence verified. Existing financial journal count remains 151; no financial posting was submitted.
- [ ] Actual posting/approval/rejection acceptance across restricted roles/offices remains open. Periodic accruals, opening balances and provisioning are separate next items.

Evidence: logs/journal-posting-native-results.json, journal-posting-native-tests.log, journal-posting-local-results.json, journal-posting-local-fixture.json; screenshots 274–277. Isolated only; publication held. No executable application JAR/WAR.
