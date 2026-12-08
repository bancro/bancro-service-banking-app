# Entity mappings — 7 December 2026

- [x] Native full-width mapping scope, filtered/paged table, consistent icons and add/edit/delete popups replace the old Material forms.
- [x] Lookups complete before forms open; Edit awaits actual saved values and rejects missing/changed selections. Changing mapping type cancels obsolete requests; changing filters clears stale results.
- [x] Valid positive known entity IDs, real calendar dates, optional start/end dates and ordered date ranges are checked. Date formatting uses explicit ISO dates without timezone conversion.
- [x] Permission rechecks, unchanged edits, Cancel, duplicate/pending requests, rejected/uncertain outcomes, approval notices and teardown pass 37 focused UI tests. Production build and app/spec/HTML/style gates pass; affected gates rerun after aligning optional dates with backend rules.
- [x] Eleven actual local read endpoints pass: five mapping types, office/role/product/charge lookups and all five mapping lists. The original empty mapping lists remain unchanged after browser validation.
- [x] Browser checked all five mapping types, empty-charge handling, office filtering, disabled invalid date submission, optional start date, popup Cancel and 390 px layout. Screenshots 301 workspace, 302 popup, 303 mobile.
- [ ] Actual access-changing create/edit/delete and restricted-role acceptance remain open. No role/office access was granted, and no mapping fixture was created. Populated Edit/delete behavior has unit evidence only.

Evidence: logs/entity-mappings-native-results.json, entity-mappings-native-recheck-results.json, entity-mappings-read.json. Isolated workspace only; publication held. No executable application JAR/WAR built.
