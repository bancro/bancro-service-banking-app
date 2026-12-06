# Current open issues — 6 December 2026

- [x] Templates UI checkpoint: native library/editor/preview, signed-in tenant mapping, create/edit/Cancel and 31 focused tests validated. See [Templates evidence](BANCRO_TEMPLATES_CHECKPOINT_20261206.md). Template delivery/merge rendering and SMS delivery remain open.

This is the consolidated follow-up list for the requested backend/frontend push. It supersedes duplicate unchecked continuation entries in historical UI checkpoints. Checked items below describe validated local scope, not whole-application or production sign-off.

## Validated checkpoint

- [x] All 13 spreadsheet issues and 48 supplied reports locally accepted; latest report regression covers backend paging and full CSV/PDF exports. Parameter audit covers 88 SQL reports / 302 bindings.
- [x] Standard create/read/edit/save/Cancel for all five product families; shared numbered icon tabs, previews, details, selected mobile layouts and advanced loan allocation. Product tests: 33 passed.
- [x] Tax/delinquency synthetic create/edit flows, Operations styled popups, shared form focus, service Safe-off/Simulator switching and revision-bound independent live-activation approvals validated at the scope recorded in the detailed checklists.
- [x] Backend compiled classes and 926 provider tests passed, including five PDF layout/content regressions. No executable application JAR/WAR was built.
- [x] Latest frontend production build, app/spec TypeScript, all 667 HTML templates and all 713 active SCSS files passed. Focused batches passed: customer access 55, customer actions 46, and loan exports 15 (overlapping suites; not a combined unique-test count).
- [x] Self-service directory and profile use actual route user IDs instead of hard-coded user 1. Local user 5 displayed the correct linked client; customer ID search populated the name. Review disabled editable fields; returning through Back preserved the original user. No actual user/role grant was submitted.
- [x] Reversible write probes passed; all 6,063 backend and 3,488 frontend accepted source hashes matched immediately before publication preparation. Existing uncommitted files are backed up and only reviewed task files are selected for publication.

- [x] **OPEN-02 local controls:** repeat browser verification passed for Review, Keep editing, Cancel and preserved access; selected 390 px layouts fit the viewport.
- [x] **OPEN-11 stylesheet lint:** all active source SCSS passes with zero findings and unchanged lint rules. The production build and selected customer, loan, self-service and mobile visual checks also passed; full-app acceptance remains open.


- [x] **OPEN-02 customer access form:** customer action now uses the shared user editor and actual template roles/offices, with customer prefill and validation. Browser prefill/Cancel and unit payload/error/double-save checks passed; no actual access grant was submitted.
- [x] **OPEN-06 customer actions:** all five closed-account categories and Charges Overview opened/closed as dialogs in the local browser. Fixed the closed fixed-deposit route and action labels/event propagation; populated-record routes have unit evidence.
- [x] **OPEN-06 loan actions/exports:** Make Repayment opened as a popup and Cancel preserved the loan. Repayment schedule CSV downloaded; loan report CSV/PDF contained all 6 matching rows. Hide Accruals pointer/keyboard controls, date guards, stale-result clearing and export layout passed.
- [x] **OPEN-06 shared PDF formatting:** readable A4 orientation, measured columns, labelled wide-table continuation, repeated headers/row identities, spacing, page numbers and embedded Unicode font. Source decimal precision is retained. Narrow/wide/empty/160-row/precision regressions pass; local loan report downloaded and both pages inspected.

- [x] **OPEN-01 / OPEN-10 scheduler and configuration UI:** native editors, consistent tables/icons, full-width parents, confirmed configuration switches and scheduler request safeguards passed the local build, app/spec/HTML/SCSS checks and 42 focused tests. Configuration directory/editor/Cancel, negative-number validation and 390 px layouts passed browser checks. See BANCRO_SYSTEM_ADMIN_CHECKPOINT_20261206.md; real job execution and configuration writes remain open.

- [x] **OPEN-01 / OPEN-10 business dates and COB status:** separate native date editors, correct update permission/type, confirmation/Cancel, 390 px layout and cancellable non-overlapping COB polling passed build/type/template/style checks and 25 focused tests. No real processing date or job was changed. See BANCRO_BUSINESS_DATE_CHECKPOINT_20261206.md.

- [x] **OPEN-01 / OPEN-10 workflow editor controls:** native selector/table, independent Cancel state, ordered step editing, backend-matched update permission, guarded confirmation/save and error recovery passed all six local gates and 20 focused tests. Desktop/390 px unavailable-server layout verified. Real populated workflow/approval/execution remains open. See BANCRO_WORKFLOW_CHECKPOINT_20261206.md.

- [x] **OPEN-01 / OPEN-10 COB and locked-loan controls:** native COB status layout, bounded backend pages, visible-row selection, confirmation/pending/error guards and escaped diagnostics passed six local gates and 34 focused tests. Desktop/390 px error-state screenshots recorded in BANCRO_LOCKED_LOANS_CHECKPOINT_20261206.md. Populated browser and real processing acceptance remain open.

- [x] **OPEN-01 / OPEN-10 email settings:** native External Services/SMTP screens, named-field mapping, protected stored passwords, dirty-only guarded updates, validation and desktop/390 px Cancel checks passed six local gates and 24 focused tests. See [Email evidence and action/template connection](BANCRO_EMAIL_CHECKPOINT_20261206.md). Actual SMTP save/delivery and saved-template email rules remain open.
- [x] **Report presentation accepted:** friendly table/PDF headings, compact single-record/empty PDF layout and 13 backend / 15 frontend focused tests passed. The user accepted the reports and requested moving on. See [audit scope and image provenance](BANCRO_REPORT_PRESENTATION_CHECKPOINT_20261206.md).

## Open work (one ID per workstream)

- [ ] **OPEN-01 — Administration:** finish advanced Accounting, System configuration, jobs/services and linked create/edit/error/permission walkthroughs. Complete unavailable two-factor/branding/contact configuration where supported. SMTP real save/delivery and saved-template email/action rules remain open; the email UI controls are validated. Scheduler live list/detail/save/history/execution is blocked locally by HTTP 405 (batch-manager mode disabled); mode was not changed. Global configuration and Business Date real save/approval, Workflow Jobs, COB processing and locked-loan acceptance remain open; the checked date editor and polling controls are complete.
- [ ] **OPEN-02 — Self service:** implement App configuration and Task management; complete real user provisioning/access acceptance and remaining mobile interactions. Review/Keep editing/footer Cancel and profile/editor/directory 390 px width checks passed on 5 December; original roles and linked customer were retained. The earlier transition concern was not reproduced. Unit/mock save tests do not establish real access provisioning acceptance.
- [ ] **OPEN-03 — Products:** optional product combinations, all mobile editor interactions and direct restricted-role API rejection acceptance. Existing standard five-family acceptance remains complete. Automatic approval review blocked empty POST/PUT probes because they could modify records; no bypass or live attempt was made.
- [ ] **OPEN-04 — Teller:** vault allocation/return, close/reopen, cash variance, external failure/recall and remaining office/role acceptance. Existing withdrawal/context/close-blocking and receipt audit checks remain complete.
- [ ] **OPEN-05 — Payments and reconciliation:** finish maker-checker/provider walkthroughs and exception outcomes. Independently approved requests, rejection/cancellation, account lookup and scoped paging have local implementation/test evidence; remaining external outcomes are not signed off.
- [ ] **OPEN-06 — Customer and loan actions:** finish the remaining action submit/error/permission paths and other account/report export routes. The checked customer dialogs, Make Repayment open/Cancel, schedule CSV and loan report CSV/PDF are complete; these checks do not sign off every financial action.
- [ ] **OPEN-07 — Reports deployment:** deployed Client Listing PDF reproduction/verification (RPT-08), final role/menu checks and deployed acceptance of all migrated reports. Local 48-report migration acceptance is complete.
- [ ] **OPEN-08 — Activity/dashboard deployment:** deployed filtered/scoped totals (ACT-03), verify dashboard metadata and real trend/collection/disbursal data (DASH-01). Local metadata/UI work is included; do not infer deployed success.
- [ ] **OPEN-09 — Authentication and joint accounts:** verify deployed bancro administrator identity/credentials (AUTH-03), deployed MFA/recovery (AUTH-04), and joint-account workflow/visual acceptance (JNT-09). No passwords belong in this document or Git.
- [ ] **OPEN-10 — App-wide design acceptance:** finish every remaining linked form, menu, icon, popup, table, width and desktop/mobile walkthrough. Shared CSS and tab icon inventory are not 100% functional acceptance (UI-01).
- [ ] **OPEN-11 — Quality gates:** resolve broad legacy frontend tests (latest local baseline: 361 failures / 1,070), finish broader visual acceptance (stylesheet cleanup, production build and selected visual checks now pass), dependency audit (146 findings / 8 critical), and failed backend compatibility/integration rerun (CI-02/CI-03). Focused passing checks do not close these gates.
- [ ] **OPEN-12 — Live integrations:** concurrent end-to-end activation tests, separately named configuration maker/checker permission review, certified NIBSS/NPS/POS credentials/profiles and provider acceptance. No live provider activation was attempted. See BANCRO_SERVICE_CONTROLS_GUIDE.md in backend docs.
- [ ] **OPEN-13 — Release acceptance (deferred):** both checkpoint pushes and deployment workflows succeeded; frontend compatibility findings and backend integration/deployed QA remain open. On 5 December the user requested focusing on non-deployment work.

## Continuation constraints

Use the approved shared theme and preserve existing work. Tick only validated scope; record the evidence with the same OPEN ID rather than creating another duplicate task. Build and test locally before each further push; do not build an executable application JAR/WAR. Share screenshots containing only authorized synthetic local test data. Stop at 1% included Codex allowance remaining; do not use paid credits or redeem resets.

Historical evidence remains in BANCRO_MASTER_TASKS.md (backend) and BANCRO_UI_IMPLEMENTATION_TASKS.md (frontend). Workspace logs/screenshots remain under E:/ChatGPT/Codex/ui-local-validation-20261204. This document is portable and contains no runtime credentials.
