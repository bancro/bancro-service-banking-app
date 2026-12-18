# Customer-access Task Management — 6 December 2026

Scope: the Task Management placeholder in OPEN-02. All changes remain in isolated local copies. No changes were applied, committed, merged or pushed to the actual repositories.

- [x] Replaced the TODO screen with a themed customer-access queue, search, server-page requests, totals, refresh, outline action icons and review popup.
- [x] The server reuses the existing checker inbox's office and permission restrictions. Only pending customer-user CREATE/UPDATE/DELETE requests are projected. Staff-user requests and malformed input are excluded; duplicate permission joins are deduplicated.
- [x] Review displays allowlisted requested changes. Passwords, tokens and raw command JSON are never returned. Password-change intent is visible without the password.
- [x] Approval/rejection reuse the normal command path and audit. Own requests cannot be decided here, even by a superuser. Completed/stale and unsupported decisions are rejected. The API response contains only the request ID and decision.
- [x] All 11 actual local API checks passed: paging/filtered total, redaction, independent-review flag, own-request rejection, staff-request exclusion, unsupported decision rejection, independent approval, unchanged customer record, independent rejection, repeated-decision rejection and anonymous-access rejection.
- [x] The approval fixture requested the existing value on an existing synthetic customer user. The complete user record was identical before and after. No account was created and no access was granted or changed.
- [x] Backend compiled and 6 focused tests passed. Frontend production build, app/spec TypeScript, all HTML, changed SCSS and 35 selected tests passed. A real-module rendering test covers the table, date and refresh icon. No executable application JAR/WAR was built.
- [x] In-app browser verified populated queue, Review and Cancel, and disabled approval/rejection for the current maker. At 390 px the document width was 390 px and popup width 358 px; mobile Cancel worked. Temporary viewport override was reset.
- [x] Five owned synthetic command rows were removed after image capture. Actual source repositories retained their original state, including unrelated frontend untracked files.

## Remaining scope and limits

- [ ] App configuration still contains unconnected placeholder controls. No backing app-branding/configuration endpoint or consuming customer application was found in the inspected source; this requires implementation and validation, not a cosmetic completion tick.
- [ ] Real customer provisioning, all role/office combinations, access removal/change scenarios and large-queue load acceptance remain under OPEN-02. The new screen uses the existing permission-scoped inbox query, then filters and pages its safe projection in the service; it does not introduce SQL-level paging to that legacy query.
- [ ] Publication is held by the user. Do not copy into E:/Source, commit, merge or push until renewed instructions. Reports remain accepted.

## Evidence

Workspace: E:/ChatGPT/Codex/ui-local-validation-20261204.

- `logs/customer-access-tasks-local-results.json`: 11 passing actual API checks.
- `logs/customer-access-tasks-backend-results.json`: backend compilation and 6 tests.
- `logs/customer-access-tasks-ui-results.json`: all six passing frontend gates, including 35 tests.
- `screenshots/220-customer-access-tasks.jpg`: queue with synthetic records.
- `screenshots/221-customer-access-review.jpg`: desktop review popup.
- `screenshots/222-customer-access-tasks-mobile.jpg`: mobile queue.
- `screenshots/223-customer-access-review-mobile.jpg`: mobile popup.
- `self-service-tasks-changed.json` and `review-artifacts/self-service-tasks-before`: selected local paths and original source backups.

An initial API attempt ran before the restarted backend listener was ready and created no lasting fixtures. It was not counted as success. Browser verification caught an unregistered refresh icon; the icon was corrected and the final full frontend gate and rendering test passed afterward.
