# Business date and COB status checkpoint — 6 December 2026

This checkpoint closes only the validated local controls under OPEN-01 and OPEN-10. Deployment belongs to the user.

- [x] Business date and close-of-business date have separate native editors, confirmed server values, correct update type, explicit date format, required/calendar validation, independent Cancel and confirmation.
- [x] Editing uses the backend permission UPDATE_BUSINESS_DATE. Unchanged values, duplicate submission and pending controls are guarded; queued requests do not display an unconfirmed date as saved.
- [x] Business date/footer regressions: 19 tests passed. Actual browser checks covered both initial values, independent editors, invalid COB value, confirmation text and Cancel. No real processing-date write was submitted.
- [x] Desktop and 390 px layouts inspected. Screenshots: screenshots/197-business-dates.jpg and screenshots/198-business-dates-mobile.jpg in the local validation workspace.
- [x] COB status now has one cancellable polling loop, stops on unsupported server mode/error, blocks overlapping requests and refreshes status after an uncertain start. Six timer/request regression tests passed, including destruction during an in-flight request. Hidden Workflow Jobs and COB tabs load only when opened.
- [x] Local browser displayed the specific unavailable batch-server message. After leaving COB, no additional recurring console error appeared for more than five minutes; prior errors predated the fix. Batch-manager mode was not enabled and no job was run.
- [x] Production frontend build, app/spec TypeScript, all HTML, all active SCSS and 25 focused tests passed. Evidence: logs/business-date-local-results.json and logs/business-date-local-tests.log. No executable application JAR/WAR was built.
- [ ] Real processing-date save/approval and restricted-role API acceptance remain open. Local mocked writes do not establish operational acceptance.
- [ ] Real scheduler, Workflow Jobs, COB processing and locked-loan workflows remain open; this local API returns HTTP 405 / error.msg.invalid.instance.type for batch-manager endpoints.
- [ ] Remaining OPEN-01/02/03/04/05/06/10/11 work remains in BANCRO_OPEN_ISSUES.md. Deployment/live-provider work is deferred to the user.
