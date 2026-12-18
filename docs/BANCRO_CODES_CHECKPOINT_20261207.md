# Lookup codes and values — 7 December 2026

- [x] Native full-width Create/Edit Code forms and a searchable, paged values table with add/edit/delete popups now follow the shared theme and icon system.
- [x] Replaced row-index mutation with stable record IDs. Cancel retains original names and the actual active flag; sorting/filtering cannot redirect a save to another record.
- [x] Name/description/integer validation matches backend limits. Duplicate/pending requests, error recovery, route reuse and read-only controls are covered. Code deletion now uses DELETE_CODE rather than DELETE_CODEVALUE; system-defined codes cannot be edited/deleted through these controls.
- [x] Saved server values are reloaded after submission; queued commands are not presented as completed updates. Delete requires a named confirmation popup and Cancel preserves the record.
- [x] Production build, app/spec lint, all HTML templates and all code-page SCSS passed. All 29 focused tests passed; two test-helper type annotations were corrected for the final spec-lint recheck.
- [x] Eighteen actual local API checks passed, including synthetic code/value creation, update, invalid-name rejection, browser-save readback and complete fixture cleanup.
- [x] Browser verified value add/edit save, code create/rename save, active-state/name Cancel preservation, delete Cancel, search, and 390 px popup/editor layouts. Screenshots 246–250 inspected. Both owned codes and all three synthetic values were removed after verification.
- [ ] Exhaustive restricted-role API/office combinations, queued-code maker-checker approval and every administrative workflow remain open. Browser deletion was tested through Cancel; actual synthetic deletion was verified through the API during cleanup.

Evidence: logs/codes-native-results.json, codes-native-lint-recheck-results.json, codes-native-tests.log, code-values-local-results.json, code-values-local-fixture.json; screenshots 246–250. Changes remain isolated with publication held. No executable application JAR/WAR.
