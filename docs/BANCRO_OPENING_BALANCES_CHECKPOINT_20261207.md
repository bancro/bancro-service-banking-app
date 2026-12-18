# Opening Balances — 7 December 2026

- [x] Native full-width office/currency editor, account grid, balanced-total cards, review popup and uniform icons replace the old Material form. Search covers all retrieved accounts; bounded client-side paging preserves form indices and totals across all pages.
- [x] Repeated retrieval replaces rows instead of appending duplicates. Office/currency changes cancel obsolete reads and clear stale amounts. Currency now reaches the backend lookup. Existing amounts populate the correct debit/credit side.
- [x] Exact minor-unit sums, precision and safe-integer limits, business-date range, known selections, unique account IDs and one side per account are validated. Both sides must have equal positive totals, matching the current backend rule.
- [x] Confirmation rechecks permission and the unchanged draft. Duplicate/pending/timeout/error/approval and teardown handling retain data without allowing uncertain repeat posting.
- [x] Production build, app/spec lint, HTML/style checks and 39 focused UI tests pass. Initial compiler compatibility and formatting/order failures were fixed and the affected gates rerun.
- [x] Fifteen actual local API/cleanup checks pass for office/currency lookups, unique eligible accounts, owned setup removal and unchanged original mappings/journals. The temporary equity account and mapping were deleted; journal count remains 151.
- [x] In-app browser verified 77 accounts, page/search preservation, 0.10+0.20=0.30, review/Keep editing, currency clearing, Cancel and 390 px layout without document overflow. Screenshots 289–292 saved.
- [ ] Actual migration/posting and independent approval remain open. The original local setup lacks activity-300 contra mapping; it was restored after testing. Existing journals also prevent opening-balance migration by the backend rule. No financial command was submitted.

Evidence: logs/opening-balances-native-results.json, ui-types-html-results.json, opening-balances-local-results.json and opening-read-fixture.json. Isolated workspace only; publication held. No executable application JAR/WAR built.
