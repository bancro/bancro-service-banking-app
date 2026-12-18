# Workflow editor checkpoint — 6 December 2026

Validated local scope under OPEN-01 / OPEN-10:

- [x] Native workflow selector and table follow the shared typography, card headings and outline icon system. Ordered steps use keyboard-accessible move controls; all actions have icons.
- [x] Local edits are copied independently from saved values. Cancel restores the saved list; invalid/duplicate links, invalid row moves and empty/unchanged submissions are blocked.
- [x] Only ALL_FUNCTIONS or UPDATE_BATCH_BUSINESS_STEP can edit. Selection/refresh is guarded while edits are unsaved, and submission requires confirmation with duplicate-request protection.
- [x] Save errors retain entered changes and require refresh before retry. Successful requests reload confirmed server values without claiming pending approvals are already applied. Subscriptions are disposed on navigation.
- [x] Production build, app/spec TypeScript, all HTML and all active SCSS passed. Twenty focused tests passed: 14 workflow regressions plus six existing COB lifecycle regressions. An unsupported icon found by the first test run was replaced with the shared outline minus icon; the full batch then passed.
- [x] Desktop and 390 px unavailable-server layouts inspected in the in-app browser, with document width equal to viewport width. Screenshots: 199-workflow-jobs.jpg and 200-workflow-jobs-mobile.jpg. Local batch mode returns HTTP 405; no real workflow was modified and no job was started.
- [ ] Populated workflow browser save/approval, restricted-role API and operational execution acceptance remain open because this local server has batch-manager mode disabled. Mock tests do not replace those checks.
- [ ] Locked-loan paging/filter/selection/error handling and remaining COB form styling remain open. Review found a fixed 5,000-row local fetch and selection that includes hidden filtered rows; these need correction before acceptance.

Evidence in E:/ChatGPT/Codex/ui-local-validation-20261204/logs/workflow-local-results.json and workflow-local-tests.log. Existing source work is preserved. No executable application JAR/WAR was built. Deployment follow-up belongs to the user.
