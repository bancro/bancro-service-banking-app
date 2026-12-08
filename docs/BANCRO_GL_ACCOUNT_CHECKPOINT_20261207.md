# GL account maintenance — 7 December 2026

- [x] Full-width native create/edit/detail pages, consistent card headings/buttons/icons, optional-field placeholders and named enable/disable/delete confirmation popups.
- [x] Correct account-type parent/tag choices, stale-choice clearing, subledger query defaults, missing-tag handling, boolean false, form limits and changed-only edit payloads. Cancel and duplicate/pending/error/approval safeguards verified.
- [x] Backend accepts manual-entry-only, usage-only and optional-field-clear updates. Invalid tags and explicit null required fields are rejected. Malformed boolean errors serialize as HTTP 400 rather than HTTP 500.
- [x] Corrected the journal-entry relationship used by usage conversion and deletion. Existing posted-entry deletion/conversion protections pass regression tests.
- [x] Production build, app/spec lint, all HTML templates and scoped SCSS pass. Nine backend and 29 focused frontend tests pass. Final SCSS-only recheck corrected quote formatting without changing rules.
- [x] Thirty-three distinct actual local API checks passed, including saved-state readback, browser description save, usage changes, optional-field clearing, enable/disable, invalid-input rejection and cleanup. Both owned unused ledgers (78/79) were removed and verified absent; no journal transaction was posted.
- [x] In-app browser verified editor save, pristine Save disabled, enable/delete popup Cancel, subledger type/parent prefill, classification-dependent parent options and 390 px form widths. Screenshots 251–254 inspected.
- [ ] Exhaustive restricted-role API combinations, real maker-checker approval and every accounting workflow remain open. Browser state-changing confirmations were tested through Cancel; actual owned-ledger changes/deletion were checked through the API.

Evidence: logs/gl-native-backend-results.json, gl-native-backend-tests.log, gl-native-ui-results.json, gl-native-ui-tests.log, gl-native-style-final-results.json, gl-native-local-final-results.json. The local API retry log preserves failures found and corrected during development. Changes remain isolated; publication held. No executable application JAR/WAR.
