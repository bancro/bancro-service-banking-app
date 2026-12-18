# System administration checkpoint — 6 December 2026

This checkpoint covers the local scheduler and global configuration UI. It does not close OPEN-01 or establish real scheduled-processing acceptance.

- [x] Local production build, app/spec TypeScript lint, all HTML templates and all active SCSS passed. Forty-two focused scheduler/configuration/shell tests passed.
- [x] Scheduler list, details, editor, history and custom-parameter dialog use the shared layout, icons and native fields. Parent cards fill the available page width and avoid nested vertical scrolling.
- [x] Scheduler tests cover permissions, confirmation/Cancel, duplicate submission, filtered eligible selection, stale selections during refresh, partial failures, parameter validation/copying, exact history filters and save errors.
- [x] Browser shows the precise batch-server restriction with unavailable state and disabled execution controls. Failed loads do not present a successful empty result or retain selectable stale jobs.
- [x] Global configuration directory and editor use the approved table/form styling, icon buttons and full-width parent layout. The editor has a single page heading.
- [x] Configuration tests cover confirmation/Cancel, approval-pending responses, server-confirmed switch state, duplicate requests, read-only roles, error recovery, changed-fields-only payloads, numeric/date validation and leaving the editor.
- [x] Local browser loaded 54 settings. Search after paging returned the correct first-page result. Switch confirmation was cancelled without changing the setting. Negative numeric input disabled Save; editor Cancel returned to the directory with the original value.
- [x] Configuration editor and directory fit a 390 px viewport. The wide table scrolls inside its own container (323 px container / 820 px table); document width remains 390 px. Desktop viewport restored afterward.
- [x] Reviewed changes in the isolated workspace before source application. Reversible write probes passed for E:/ChatGPT/Codex and both E:/Source/2026/bancro repositories; accepted source hashes matched.
- [ ] Actual scheduler list/detail/edit/history/execution against a batch-processing server. Current local API returns HTTP 405 / error.msg.invalid.instance.type for jobs/scheduler because it is not running in batch-manager mode. No server mode or processing state was changed.
- [ ] Real global configuration save/approval acceptance, Business Date editor, Workflow Jobs and COB forms remain within OPEN-01. This checkpoint's save/error/permission checks use test doubles; browser checks did not submit a global setting change.
- [ ] Remaining Accounting, System and other administration walkthroughs, full application mobile/functional acceptance and broad legacy quality gates remain open under their existing IDs.

No application JAR/WAR was built. No live payment/provider action, security-role grant or deployment monitoring was performed. The user owns deployment follow-up after publication.

Evidence in the local validation workspace:
- logs/system-admin-local-results.json and logs/system-admin-local-tests.log
- screenshots/193-configuration-directory.jpg
- screenshots/194-configuration-editor-final.jpg
- screenshots/195-configuration-editor-mobile.jpg
- screenshots/196-scheduler-final.jpg
- publication-review-20261206-admin/reviewed-source.patch and publication receipt when published

Continuation: retain the single consolidated BANCRO_OPEN_ISSUES.md list. Stop at 1% included allowance remaining; do not use paid credits or redeem resets.
