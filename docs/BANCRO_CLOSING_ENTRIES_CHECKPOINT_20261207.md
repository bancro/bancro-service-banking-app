# Closing Entries — 7 December 2026

- [x] Native full-width directory/create/edit/detail and named deletion popup use shared table, card, input and icon styles. Existing array endpoint uses client-side paging; exact office-ID filtering is independent of text search.
- [x] API calendar arrays render correctly without timestamp parsing. Create validates office membership, calendar validity, business-date maximum and 500-character notes. Editing sends notes only; office/date are read-only.
- [x] Duplicate/pending/timeout/error/permission/queued-approval and Cancel guards pass; route teardown cancels in-flight work and wizard timers. Six frontend gates and 34 focused UI tests pass.
- [x] Twenty-one actual local API checks pass: create/read/update, invalid/duplicate/future dates, unknown office, note limits, protection of an older closure while a later one exists, browser-save readback and cleanup.
- [x] In-app browser verified exact office filtering/no results, notes save, discarded edits, deletion-popup Cancel, create Cancel and 390 px width. Screenshots 262–265 inspected.
- [x] Both owned closures removed through the API. The dedicated synthetic office was removed with exact identity and foreign-key guards because the office API has no delete operation. All original accounting periods remain unchanged; no posting occurred.
- [ ] Exhaustive restricted-role/office permutations, actual maker-checker approval and financial posting against closed periods remain open.

Evidence: logs/closures-native-results.json, closures-native-tests.log, closures-native-local-results.json and closures-native-local-fixture.json; screenshots 262–265. Isolated workspace only, publication held; no application JAR/WAR.
