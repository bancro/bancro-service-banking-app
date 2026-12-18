# Journal Search — 7 December 2026

- [x] Native responsive filters and ledger table use shared cards, outline icons, explicit Search/Reset, server sorting and bounded backend pagination. Pages retain applied filters while a new filter draft is edited.
- [x] Fixed submitted-from-only lower-bound filtering and submitted-to filtering when transaction-from is present. Added explicit systemEntriesOnly query support; legacy manualEntriesOnly=false continues returning all entries. Updated generated-client test call sites.
- [x] Invalid dates/ranges and unknown selections are rejected. New searches cancel old requests; loading/error/timeout states clear stale rows. Page/sort sizes are constrained and subscriptions end on teardown.
- [x] Production build, app/spec lint, HTML/style checks, 14 focused UI tests and 5 backend regression tests pass. The first compile found two client call sites; both were corrected and the complete compile rerun passed.
- [x] Twelve read-only actual API checks pass against 151 existing synthetic postings, including 10 manual and 141 system entries, paging, dates, lookup, sort and unchanged journal row count.
- [x] In-app browser verified system-only 141 count, second page, no-match search, Reset, linked transaction detail and 390 px document width. Final Reset outline icon inspected. Screenshots 266–269 recorded; 269 supersedes the initial missing-icon capture.
- [ ] Linked transaction detail/reversal, journal creation/frequent posting, exhaustive role/office checks and real posting acceptance remain open.

Evidence: logs/journal-search-native-results.json, journal-search-backend-results.json, journal-search-native-local-results.json; screenshots 267–269. No financial writes or fixture creation. Isolated source only; publication held. No executable application JAR/WAR.
