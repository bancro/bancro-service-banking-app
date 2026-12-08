# Financial Activity Mappings — 7 December 2026

- [x] Native searchable/sortable directory, create/edit/detail forms and named confirmation popup follow shared styles. Directory pagination is client-side over the existing array endpoint; report backend paging is unaffected.
- [x] Account options follow each activity's declared GL type. Changing activity clears stale accounts; required selections, compatible choices, changed-only updates and permissions are validated.
- [x] Backend update validation now accepts cash-at-vault and cash-at-teller activities already supported by create; explicit null and empty updates are rejected.
- [x] Duplicate requests, pending/error/timeout/queued-approval states, route teardown and safe Cancel are covered. All six frontend gates, final label recheck, 29 UI tests and 3 backend tests pass.
- [x] Nineteen actual local API checks pass, including browser save readback, account-only/activity-only updates, invalid payload rejection and exact preservation of existing mappings.
- [x] In-app browser verified search, details, editor save, activity-change clearing, disabled invalid Save, Cancel and delete-popup Cancel. At 390 px, document width is 390 px. Screenshots 259–261 inspected.
- [x] Owned synthetic mapping and both unused ledgers removed and verified absent. No financial posting occurred.
- [ ] Exhaustive restricted-role/office permutations, actual maker-checker approval and business posting remain open.

Evidence: logs/mappings-native*-results.json and mappings-native-local-fixture.json; screenshots 259–261. All changes remain isolated and publication is held. No executable application JAR/WAR.
