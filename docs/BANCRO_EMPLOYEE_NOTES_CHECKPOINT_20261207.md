# Employee administration and notes regression checkpoint — 7 December 2026

- [x] Employee create/edit/profile use native shared fields, icons, review popup, status and responsive layout. Custom data forms remain attached to employee profiles.
- [x] Correct API date-array conversion, historical joining dates, international names, server length limits, optional mobile clearing and partial updates. Required names/date/office and permission/review/pending/uncertainty guards covered.
- [x] 42 focused employee/shell tests, production build and app/spec/HTML/style rechecks pass. Updated shell expectations ensure one heading on employee forms.
- [x] Eighteen local API/readback/cleanup checks pass. Actual browser review/save, blank-name validation, Discard and 390 px layout verified. Owned unreferenced employee removed; all 63 original staff unchanged. Images 346 review, 347 saved profile, 348 mobile editor.
- [x] Fixed note callback context so customer/group/loan/savings notes retain parent services and authenticated author. Shared and centre edit/delete dialog dismissal no longer dereferences an absent result.
- [x] Six legacy authenticated/resolved fixtures repaired. 23 focused notes/home tests pass using actual child templates and permission directives; add/edit/delete callbacks and dialog cancellation covered. No live notes mutated by these unit checks.
- [ ] Employee independent approval, exhaustive restricted-role combinations and attached custom-form save combinations remain unverified.
- [ ] Broader frontend regression is still open; a new full run is required after these focused repairs. Remaining administration forms and workflow execution remain open.

Evidence: logs/employee-native-results.json, employee-recheck-results.json, employee-api-checks.json, notes-regressions-results.json. Local-only changes; publication hold remains. No application JAR/WAR built.
