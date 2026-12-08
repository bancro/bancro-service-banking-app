# Data Tables — 7 December 2026

- [x] Native linked directory/create/edit/detail screens, field/review/delete popups, consistent icons and responsive layout replace the old Material forms. Guided setup navigation is retained.
- [x] Editor preserves resolver data and registered application/subtype; final add/rename/remove changes are derived from original field identities. Existing types, lengths, constraints and lookup codes are retained during rename.
- [x] Backend detects both create-time alias and legacy unique/index names; rename retains omitted text length. Four backend regressions pass.
- [x] Field validation, permission rechecks, changed drafts, Cancel, duplicate requests, uncertain results, refresh overlap and teardown pass 52 focused UI tests. Production build, app/spec/HTML/style gates pass; affected gates rerun after final refinements.
- [x] 16 actual local API/readback/cleanup checks pass, including eight field types, repeated text rename, add/remove, dropdown rename and browser save. Original 58 table registrations restored after removing the owned empty fixture.
- [x] In-app browser verified paging/search, delete Cancel, edit review/Cancel/save, actual readback, add-field dropdown, editor Cancel and 390 px popup without document overflow. Images: 307 review, 308 mobile field editor, 309 saved detail.
- [ ] Populated-data schema migrations, every legacy field variant, independent approval and exhaustive role combinations remain outside this checkpoint.

Evidence: logs/data-tables-native-results.json, data-tables-native-recheck-results.json, data-tables-backend-results.json, data-tables-api-checks.json, data-table-fixture.json. Isolated workspace only; publication held. No executable application JAR/WAR built.
