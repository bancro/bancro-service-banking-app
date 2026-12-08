# Payment Types and workflow safeguards — 7 December 2026

- [x] Payment Types directory/create/edit and review/delete popups use native shared layout, icons, searchable ordered table, pagination and field validation. Delete dismissal no longer dereferences an absent response; ID comparison and final-page removal are stable. System-defined types have no delete control.
- [x] Server rejects missing/blank/overlong names; partial updates preserve omitted fields and permit optional description clearing. Five backend regressions, 39 focused UI tests and production/app/spec/HTML/style gates pass.
- [x] Seventeen actual API/readback/cleanup checks pass. Browser search, negative-position/blank-name validation, review/Keep editing, actual save, edit Cancel and delete Cancel verified. Owned synthetic type removed through API; all original eight types unchanged.
- [x] Desktop/table and 390 px editor evidence: images 324 review, 326 final directory and 327 loaded mobile form. Image 325 was a blank capture and is not acceptance evidence.
- [x] Workflow editor rechecks permission, selected job and reviewed draft before submission; bounded load/save requests and dialog teardown pass 26 focused tests plus build/app/spec/HTML/all-style gates.
- [x] Actual read-only workflow probe and browser show the correct unavailable state: HTTP 405, error.msg.invalid.instance.type. Image 329 is settled evidence; image 328 was a tab transition.
- [ ] Real populated workflow edits, independent approval, scheduler/COB execution and processing-date changes remain unverified: local batch-manager mode is disabled. No server mode, job or date changed.
- [ ] Payment-type independent maker-checker approval and exhaustive restricted-role combinations remain open.

Evidence: logs/payment-types-native-results.json, payment-types-backend-results.json, payment-types-api-checks.json, workflow-local-results.json, workflow-runtime-probe.json. All changes remain isolated/unpublished. No executable application JAR/WAR built.
