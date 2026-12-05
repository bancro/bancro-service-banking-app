# Current open issues — 5 December 2026

This is the consolidated follow-up list for the requested backend/frontend push. It supersedes duplicate unchecked continuation entries in historical UI checkpoints. Checked items below describe validated local scope, not whole-application or production sign-off.

## Validated checkpoint

- [x] All 13 spreadsheet issues and 48 supplied reports locally accepted; latest report regression covers backend paging and full CSV/PDF exports. Parameter audit covers 88 SQL reports / 302 bindings.
- [x] Standard create/read/edit/save/Cancel for all five product families; shared numbered icon tabs, previews, details, selected mobile layouts and advanced loan allocation. Product tests: 33 passed.
- [x] Tax/delinquency synthetic create/edit flows, Operations styled popups, shared form focus, service Safe-off/Simulator switching and revision-bound independent live-activation approvals validated at the scope recorded in the detailed checklists.
- [x] Backend compiled classes and 921 provider tests passed. No executable application JAR/WAR was built.
- [x] Latest frontend production build, app/spec TypeScript, all 667 HTML templates, changed self-service styles and 27 focused self-service/shell/customer-lookup tests passed.
- [x] Self-service directory and profile use actual route user IDs instead of hard-coded user 1. Local user 5 displayed the correct linked client; customer ID search populated the name. Review disabled editable fields; returning through Back preserved the original user. No actual user/role grant was submitted.
- [x] Reversible write probes passed; all 6,063 backend and 3,488 frontend accepted source hashes matched immediately before publication preparation. Existing uncommitted files are backed up and only reviewed task files are selected for publication.

## Open work (one ID per workstream)

- [ ] **OPEN-01 — Administration:** finish advanced Accounting, System configuration, jobs/services and linked create/edit/error/permission walkthroughs. Complete unavailable two-factor/branding/contact configuration where supported.
- [ ] **OPEN-02 — Self service:** implement App configuration and Task management, complete real user provisioning/access acceptance, mobile checks and review/Keep editing/footer Cancel verification. These latter controls did not visibly transition in the final browser attempt; Back did. Unit/mock save tests do not establish real access provisioning acceptance.
- [ ] **OPEN-03 — Products:** optional product combinations, all mobile editor interactions and direct restricted-role API rejection acceptance. Existing standard five-family acceptance remains complete. Automatic approval review blocked empty POST/PUT probes because they could modify records; no bypass or live attempt was made.
- [ ] **OPEN-04 — Teller:** vault allocation/return, close/reopen, cash variance, external failure/recall and remaining office/role acceptance. Existing withdrawal/context/close-blocking and receipt audit checks remain complete.
- [ ] **OPEN-05 — Payments and reconciliation:** finish maker-checker/provider walkthroughs and exception outcomes. Independently approved requests, rejection/cancellation, account lookup and scoped paging have local implementation/test evidence; remaining external outcomes are not signed off.
- [ ] **OPEN-06 — Customer and loan actions:** complete popup/action regressions, account/closed-account/charges popups, repayment schedule downloads and full export checks across affected routes.
- [ ] **OPEN-07 — Reports deployment:** deployed Client Listing PDF reproduction/verification (RPT-08), final role/menu checks and deployed acceptance of all migrated reports. Local 48-report migration acceptance is complete.
- [ ] **OPEN-08 — Activity/dashboard deployment:** deployed filtered/scoped totals (ACT-03), verify dashboard metadata and real trend/collection/disbursal data (DASH-01). Local metadata/UI work is included; do not infer deployed success.
- [ ] **OPEN-09 — Authentication and joint accounts:** verify deployed bancro administrator identity/credentials (AUTH-03), deployed MFA/recovery (AUTH-04), and joint-account workflow/visual acceptance (JNT-09). No passwords belong in this document or Git.
- [ ] **OPEN-10 — App-wide design acceptance:** finish every remaining linked form, menu, icon, popup, table, width and desktop/mobile walkthrough. Shared CSS and tab icon inventory are not 100% functional acceptance (UI-01).
- [ ] **OPEN-11 — Quality gates:** resolve broad legacy frontend tests (last full baseline: 367 failures / 833), stylesheet findings (latest tracked 283 findings / 54 files), dependency audit (146 findings / 8 critical), and failed backend compatibility/integration rerun (CI-02/CI-03). Focused passing checks do not close these gates.
- [ ] **OPEN-12 — Live integrations:** concurrent end-to-end activation tests, separately named configuration maker/checker permission review, certified NIBSS/NPS/POS credentials/profiles and provider acceptance. No live provider activation was attempted. See BANCRO_SERVICE_CONTROLS_GUIDE.md in backend docs.
- [ ] **OPEN-13 — Release acceptance:** publish this checkpoint to backend bancro/frontend development, verify remote CI/deployment, then complete deployed QA-01. A successful push alone does not close deployment acceptance.

## Continuation constraints

Use the approved shared theme and preserve existing work. Tick only validated scope; record the evidence with the same OPEN ID rather than creating another duplicate task. Build and test locally before each further push; do not build an executable application JAR/WAR. Share screenshots containing only authorized synthetic local test data. Stop at 2% included Codex allowance remaining; do not use paid credits or redeem resets.

Historical evidence remains in BANCRO_MASTER_TASKS.md (backend) and BANCRO_UI_IMPLEMENTATION_TASKS.md (frontend). Workspace logs/screenshots remain under E:/ChatGPT/Codex/ui-local-validation-20261204. This document is portable and contains no runtime credentials.
