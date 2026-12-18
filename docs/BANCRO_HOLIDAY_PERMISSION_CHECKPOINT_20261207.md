# Holiday administration and user permission checkpoint — 7 December 2026

- [x] Holiday create/edit/details now use native fields, office search/selection, review dialogs, icons, shared card styling and responsive layout. Active-field restrictions, date ordering, repayment modes, required fields, partial updates and uncertainty handling covered.
- [x] Fixed backend holiday validation: blank names, description lengths, reversed ranges and unknown repayment modes; partial updates now report validation errors even when no offices array is supplied.
- [x] 45 focused holiday/shell tests, six new backend holiday tests, production frontend build and app/spec/HTML/style checks pass.
- [x] Twenty local holiday API/readback/cleanup checks pass. Browser review, Discard, action Cancel, blank-name validation and 390 px layout verified. The owned holiday was never activated and was soft-deleted through the API; original calendar unchanged. Images 349, 350 and 352.
- [x] Explicitly approved temporary READ_USER-only role/user test completed: authorized read succeeds, forbidden profile update returns the backend field-permission error and leaves data unchanged. Administrator partial/profile saves and optional-email clearing retain role and office; empty roles rejected.
- [x] Actual browser Save and Cancel verified. Sixteen API/readback/cleanup checks pass. Temporary user and role deleted, original 34 users and nine roles restored exactly. Previous approval blocker is resolved for this specific test. Image 353.
- [x] Full backend regression: 1,046 tests pass. No application JAR/WAR built.
- [ ] Full frontend regression: 1,797 pass, 250 fail out of 2,047. Twelve fewer failures than the preceding run; failure inventory regenerated. Broader fixture and workflow repairs remain open.
- [ ] Actual holiday activation/schedule processing, independent maker-checker execution and exhaustive restricted-role combinations remain unverified.
- [ ] Remaining administration forms still open. Surveys, reports and deployment work remain outside the current scope.

Evidence: logs/holiday-recheck-results.json, holiday-api-checks.json, user-admin-native-local-results.json, backend-results.json and frontend-regression-failures.json. Changes remain local; publication hold remains.
