# User administration native interface — 7 December 2026

- [x] Shared profile cards, native user editor and responsive password popup; icons, spacing and headings follow the shared theme.
- [x] Editor preserves assigned roles/staff, submits only edited fields, supports optional email clearing, validates required names and prevents duplicate requests. Staff lookup cancels stale requests and exposes retry errors.
- [x] Password popup validates matching values without imposing a separate hard-coded password policy. Cancel is safe in both administrator and own-profile callers; backend policy remains authoritative.
- [x] Production build, app/spec lint, all HTML templates and selected SCSS passed. All 19 focused user/password/shell tests passed after correcting test matcher compatibility.
- [x] In-app browser verified original user data, empty-password disabled confirmation, missing-name disabled Save, edited-name Cancel preservation and 390 px editor with no horizontal document overflow. Screenshots 237–240 inspected.
- [ ] Actual user update and READ_USER-only rejection test require specific approval to create a temporary local role/user. Automatic approval review rejected the prepared fixture before execution; no user or role was created. No account password or existing permission was changed.
- [ ] This checkpoint does not close whole-app administration or full frontend regression.

Evidence: logs/user-admin-native-results.json and user-admin-native-recheck-results.json, user-admin-native-tests.log; screenshots/237-user-profile-native.jpg, 238-password-dialog-native.jpg, 239-user-editor-native.jpg, 240-user-editor-mobile.jpg. Changes remain isolated; no executable application JAR/WAR or publication.
