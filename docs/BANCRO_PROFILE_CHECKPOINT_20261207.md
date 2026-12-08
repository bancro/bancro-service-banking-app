# Signed-in profile — 7 December 2026

- [x] Replaced the narrow Material profile with full-width shared identity/details cards, role table, matching icons and action buttons. Language reflects the saved preference rather than a hard-coded English label.
- [x] Role administration link respects read-role access. Password popup prevents duplicate requests, supports safe Cancel, times out stalled updates and exposes recovery errors.
- [x] Confirmed password changes sign out stale credentials; commands awaiting approval keep the session and show their pending status. This behavior is verified with isolated automated tests, not by changing the actual administrator password.
- [x] Production build, app/spec lint, all HTML templates and selected SCSS passed. All 16 focused profile/password/shell tests passed after repairing the router test fixture.
- [x] Browser verified real session metadata, roles, empty-password disabled confirmation and Cancel. Desktop and 390 px profile layouts were inspected without document horizontal overflow. Screenshots 244–245 retained; final desktop image also verifies the corrected ID icon.
- [ ] Actual password entry/submission was not performed. Credential changes through the browser require the user to complete that step. Broader authentication acceptance remains open.

Evidence: logs/profile-native-results.json and profile-native-recheck-results.json, profile-native-tests.log; screenshots/244-my-profile-native.jpg and 245-my-profile-mobile.jpg. Local isolated changes only; no executable application JAR/WAR or publication.
