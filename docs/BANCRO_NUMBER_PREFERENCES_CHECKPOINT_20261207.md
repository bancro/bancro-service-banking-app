# Account number preferences — 7 December 2026

- [x] Four linked list/create/view/edit screens now share the approved native layout, responsive cards, table, icons and a named delete popup. Duplicate breadcrumbs/headings on linked forms fixed.
- [x] Custom prefix input is available and validated; account-specific options use the backend option code. Changing account type clears stale values; edit account type remains fixed.
- [x] Backend rejects missing/blank/overlong custom prefixes, null create prefix and empty updates without a server error. Explicit prefix clearing and text-only edits now work safely.
- [x] Permission, pending/duplicate request, error/timeout/uncertain outcome, approval notice, route teardown and Cancel safeguards passed 33 UI tests. Six focused backend tests pass.
- [x] Production build, app/spec lint, HTML and stylesheet gates pass. Twenty-two actual local API/cleanup checks pass, including browser-save readback. Temporary preference removed and original empty preference list restored; journal count remains 151.
- [x] In-app browser verified saved custom prefix, disabled invalid save, account-specific options, delete Cancel, editor Cancel, and 390 px form without horizontal overflow. Images: 293 delete review, 294 desktop editor, 296 mobile. Image 295 was a transient blank resize capture and is not acceptance evidence.
- [ ] Actual independent maker-checker approval and every restricted-role combination remain outside this checkpoint. No customer or financial account was created or renamed.

Evidence: logs/number-preferences-ui-results.json, number-preferences-backend-results.json, number-preferences-local-results.json, number-preferences-fixture.json. Isolated workspace only; publication held. No executable application JAR/WAR built.
