# Accounting Rules — 7 December 2026

- [x] Native searchable/sortable/paged directory and full-width create/edit/detail pages follow shared card, button, icon and input styles. The existing list API returns an array; directory paging is client-side and report backend paging is unaffected.
- [x] Debit/credit selectors support fixed accounts or tag checklists. Empty tag arrays no longer satisfy required posting-side validation. Switching modes clears stale selections and flags; submitted payloads include only the selected mode.
- [x] Stable record IDs, name/description limits, available-option validation, boolean false, duplicate/pending/error handling, Cancel, route teardown and queued-approval notices are verified. Directory rendering no longer mutates source tag associations or assumes account arrays exist.
- [x] Delete uses a named confirmation popup and DELETE_ACCOUNTINGRULE; permission is rechecked at submission. No browser deletion was submitted.
- [x] All six frontend gates and 33 focused tests pass. Twenty-four actual local API checks pass: fixed/tag transitions, tag reduction, false flags, rejected invalid options, browser save readback and complete fixture cleanup.
- [x] In-app browser verified search/no results, linked editor save, pristine/invalid Save disabled, tag-mode Cancel, delete popup Cancel, create navigation and 390 px form width. Screenshots 255–258 inspected.
- [x] Removed the owned synthetic rule, two unused GL ledgers and two temporary tag values after verifying their identities; no financial posting occurred and existing rules/ledgers/tags were retained.
- [ ] Exhaustive restricted-role API/office combinations, queued maker-checker approval and real posting with rules remain open.

Evidence: logs/rules-native-results.json, rules-native-tests.log, rules-native-local-results.json, rules-native-local-fixture.json; screenshots 255–258. Changes remain isolated; publication held. No executable application JAR/WAR.
