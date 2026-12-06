# COB layout and locked-loan controls — 6 December 2026

- [x] Native COB page headings/cards/status/actions follow the shared design. Actual desktop and 390 px unavailable-server states were inspected; page width matches the viewport.
- [x] Locked-loan list requests backend pages (25 rows by default) instead of a fixed 5,000-row fetch. Previous/Next works with the existing API, which does not expose a total. The filter explicitly applies to the current page.
- [x] Selection is limited to visible current-page rows and cleared on filter/page refresh. Execution checks permission and global processing state, confirms selected IDs, blocks duplicate requests and requires refresh after an unconfirmed result.
- [x] Error details escape markup. Opening an account does not select it. Load errors clear stale rows, missing timestamps show a dash, and subscriptions cancel on destruction.
- [x] A Windows-1252 template was normalized to UTF-8 with original bytes backed up. Full production build, app/spec TypeScript, all HTML/active SCSS and 34 focused tests passed after normalization. The test count includes 14 locked-loan tests, 14 workflow tests and six COB lifecycle tests.
- [ ] Populated locked-loan browser acceptance, operational execution and restricted-role API acceptance remain open: this local server rejects batch-manager endpoints with HTTP 405 / error.msg.invalid.instance.type. No batch mode change or real job request was made.

Image evidence (actual local application, unavailable-server state; not a populated-job acceptance screenshot):

![Desktop COB layout](E:/ChatGPT/Codex/ui-local-validation-20261204/screenshots/201-cob-processing-workspace.jpg)

![390 px COB layout](E:/ChatGPT/Codex/ui-local-validation-20261204/screenshots/202-cob-processing-mobile.jpg)

Evidence: E:/ChatGPT/Codex/ui-local-validation-20261204/logs/locked-loans-local-results.json and locked-loans-local-tests.log. No executable application JAR/WAR. Deployment follow-up belongs to the user.
