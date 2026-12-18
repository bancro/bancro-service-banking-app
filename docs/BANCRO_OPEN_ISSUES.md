# Current open issues — 8 December 2026

## Report administration and regression checkpoint — 8 December 2026

- [x] OPEN-01 / OPEN-10: report-definition create, edit, details and parameter popup use shared native fields, consistent card headings, icons, responsive widths and the application shell. Duplicate breadcrumb titles and primary-link contrast corrected.
- [x] Report editors validate required fields even after adding a parameter, retain drafts on failed or uncertain saves, block repeated submissions, distinguish queued commands from saved resources, preserve resolver/form data, and safely dismiss parameter dialogs. Stale deletion targets cannot remove an unrelated last row. Parameter pagination updates immediately.
- [x] Actual local browser acceptance: created synthetic report 211, saved and reopened an edit with category/query/parameter changes, checked parameter and delete cancellation, deleted the owned report and verified its database row is absent. Existing report definitions were not edited. Desktop and 390 px layouts checked; mobile document width equals viewport width.
- [x] OPEN-06: four account standing-instruction tabs now have working View/Edit routes, consistent icons, safe dialog cancellation, guarded repeated deletion and visible errors. Sixteen real-template tests pass. No actual standing instruction was created or deleted.
- [x] Eight loan-action forms reject invalid submissions and format request copies without mutating form dates or parent inputs. Assignment, refund and disbursement-to-savings defaults use the business date. Twenty-four real-template mocked-service tests pass; these are not live financial settlement acceptance.
- [x] OPEN-11: all 66 focused report/standing-instruction/loan-action/shell tests pass. App/spec TypeScript, all HTML, changed report styles and production frontend build pass.
- [x] Full frontend suite rerun: 2,638 passed / 115 failed / 2,753 total. Fifteen prior failing tests are resolved; no tests were skipped or excluded from the full run. Failure details are saved in logs/frontend-regression-failures.json. Backend remains at the previously validated 1,241 passing tests; no backend source changed in this UI batch.
- [ ] The full frontend quality gate remains open: 115 failures. Missing route/input fixtures dominate, but each requires review and validation before closure.
- [ ] ER-03 final joint-account browser submission remains pending; Excel remains 25/26 fully closed. User returned browser control for other visual checks. No final joint-account submission was performed.
- [ ] Standing-instruction populated browser walkthrough remains unverified: local API returns zero instructions. Other administration, financial workflow and app-wide acceptance items retain their existing OPEN IDs; this checkpoint does not claim whole-application completion.

Evidence: logs/admin-continuation-final-results.json (compiler/template/focused checks), logs/admin-continuation-build-regression-results.json (production build, full suite, final styles), logs/report-admin-cleanup.json, logs/frontend-regression-failures.json. The initial stylesheet check failed formatting; it was corrected and the final stylesheet check passes. The full-suite failure is intentionally retained.

Images: logs/483-report-parameter-popup.jpg, logs/487-report-editor-final.jpg, logs/488-report-editor-mobile-final.jpg. Earlier images 484–486 are superseded by the final desktop/mobile captures. The desktop preview is an unsaved synthetic example, separate from deleted report 211.

Changes remain isolated under ui-local-validation-20261204. No actual source-repository application, commit, merge or push; no executable application JAR/WAR. Latest included allowance: 26% remaining, paid-credit balance unchanged. Source-preservation evidence: logs/latest-source-preservation.json.

## Administrator permission and populated-schema acceptance — 8 December 2026

- [x] Fixed missing independent checker permission definitions for role permission changes and payment-type create/update/delete. Migration 0196 adds four missing definitions without granting them to any existing role or changing maker-checker switches. Two migration regressions cover idempotence and preservation of existing definitions/grants.
- [x] All 1,241 backend tests pass; no executable application JAR/WAR built. Local runtime applied the migration successfully.
- [x] Thirty-six live local checks pass: four synthetic users enroll in normal authenticator MFA; read-only grants/updates are denied; pending grants remain unusable; own approval is denied; independent approval enables access; rejected revocation preserves it and approved revocation removes access from the existing session. Fund/payment-type pending, approval, rejection and duplicate decisions pass.
- [x] All temporary scoped-approval users, roles, funds and payment types removed. Original maker-checker settings, every existing role permission and financial journal fingerprint match the baseline.
- [x] Twenty-six populated-schema checks pass: pending/approved rename preserves rows; optional-column approval and required-column rejection preserve values; rejected delete preserves rows; populated-table deletion is refused. Cleanup removed owned rows before their table, then removed temporary users/roles and restored baseline state. The initial cleanup harness incorrectly attempted table deletion before its rows; the resumed cleanup passed and the harness was corrected.
- [ ] Final joint-onboarding UI submission remains pending; API/lifecycle checks do not replace it. Excel remains 25/26.
- [ ] Other administration workflow checks and the latest full frontend baseline (2,578 pass / 130 fail) remain open. Report-definition editor regressions are currently being addressed; no claim of a green full suite.
- [ ] Production sign-in is resolved per the user. A separate incomplete TLS chain remains a deployment follow-up, not a confirmed login cause. No production configuration changed.

Evidence: logs/admin-scoped-local-results.json (36), logs/admin-scoped-fixture.json (cleaned), logs/populated-schema-local-results.json (26), logs/populated-schema-fixture.json (cleaned), logs/backend-kyc-final-results.json.
All work remains in the isolated workspace; no actual source-repository application, commit, merge or push. Latest included allowance 30%, paid credit balance unchanged. No new browser screenshots in this phase: browser takeover for final joint-account submission remains pending.


## Savings navigation follow-up — validated 8 December 2026

- [x] Followed Customer profile > Actions > Account applications > New Savings Account through Details, Terms, Charges and Preview using the synthetic product/customer. No browser submission was performed.
- [x] Fixed Terms Previous being permanently disabled. Browser verification returns to Details with the entered date retained.
- [x] Fixed Preview Cancel leading to a blank savings container. New applications now return to the originating customer/group profile; existing edit callers keep their account-relative route. Actual customer cancellation returned to /clients/1135/general and rendered the expected synthetic customer heading.
- [x] Six real-template navigation/terms checks pass. Updated frontend production build, application/spec TypeScript and all HTML checks pass.
- [ ] Full frontend suite: 2,578 passed / 130 failed / 2,708 total. Inventory: logs/frontend-regression-savings-failures.json. Earlier 131-failure results below are historical checkpoints.
- [ ] ER-03 retains its final submission-to-joint-setup UI acceptance item; form navigation/preview/cancellation and the separate actual API onboarding/lifecycle are verified. Excel remains 25/26 fully closed. Do not infer a browser submission from API coverage.
- [ ] Other administration/workflow items retain their existing OPEN IDs and scope.

Screenshots: logs/479-savings-navigation-preview-fixed.jpg and logs/480-savings-cancel-returns-profile.jpg. No account was submitted by this browser walkthrough. No executable application JAR/WAR; no actual source-repository application, commit, merge or push. Latest included allowance: 31% remaining; paid credits unchanged.

## Latest joint lifecycle and administration checkpoint

- [x] Joint onboarding API, inactive-holder freeze, reactivation hold, independently approved replacement and cleanup: 31 live checks plus 12 cleanup checks pass.
- [x] Draft-preserving provisioning links, sign-in return navigation, access checkbox layout, desktop/mobile review and Cancel verified with screenshots.
- [x] Wrong-parent lookup mutation fixed: five backend tests and ten local API/cleanup checks pass. Scheduler detail regression fixed; 29 scheduler tests pass.
- [x] Final backend: 1,239 pass. Joint/navigation UI: 35 pass. Production frontend build and type/template/style gates pass. Local-only changes; no application JAR/WAR.
- [ ] ER-03: final create-from-customer UI walkthrough remains; the Excel count is 25/26. API onboarding and recorded lifecycle/mobile acceptance are now complete.
- [ ] Full frontend: 2,573 pass / 131 fail (2,704 total). Remaining administration workflows retain their existing OPEN IDs.

Evidence: [joint lifecycle and administration checkpoint](BANCRO_JOINT_LIFECYCLE_CHECKPOINT_20261208.md).

## Prior joint/account administration continuation

- [x] Standard manual journal independent approval, permission denial, reversal, duplicate prevention and cleanup: 26 actual local checks pass. See [administrator journal evidence](BANCRO_ADMIN_JOURNAL_CHECKPOINT_20261208.md).
- [x] Joint mandate configuration, independent review, 2-of-3 consent, lifecycle freeze and document-reviewed revision pass local backend/UI/API checks. All temporary access is cleaned up. See [joint mandate evidence](BANCRO_JOINT_MANDATE_CHECKPOINT_20261208.md).
- [ ] ER-03 stays partially open for full account-creation/provisioning and mobile/survivor acceptance; the Excel count remains 25/26 fully closed. Legal ownership transfer is not implemented by changing primary contact.
- [ ] Remaining administration workflows and the 132-failure full frontend baseline remain open. Current backend suite: 1,234 pass; current focused joint suite: 32 pass; UI: 16 pass; final production frontend build passes. Changes are local only.

Historical status at the earlier three-hour cutoff (superseded by the continuation above): nine non-deployment workstreams remain partly open. Latest backend suite: 1,220 passed. Latest frontend: 2,539 passed, 132 failed; this gate is not passed. Last production build passed. The later Excel workbook remains 25/26 closed; ER-03 joint onboarding and mandate lifecycle is unfinished. Standard teller allocation/return and independent administration approvals are now validated. SMS/surveys and deployment/provider work remain deferred. Earlier checked historical entries below describe only their recorded local scope.

The completed checkpoint was merged through backend PR #9 and frontend PR #8. Subsequent fixes remain isolated and unpushed. All accepted actual-source hashes still match. See the final checkpoints at the end for evidence; do not treat older failure counts as current.

- [x] Templates UI checkpoint: native library/editor/preview, signed-in tenant mapping, create/edit/Cancel and 31 focused tests validated. See [Templates evidence](BANCRO_TEMPLATES_CHECKPOINT_20261206.md). Later email rendering and delivery-control evidence is listed below; SMS delivery remains open.

This is the consolidated follow-up list for the requested backend/frontend push. It supersedes duplicate unchecked continuation entries in historical UI checkpoints. Checked items below describe validated local scope, not whole-application or production sign-off.

## Validated checkpoint

- [x] Original 13-ticket workbook and 48 supplied reports locally accepted; the later Bancro Fixes and Update workbook is separately 25/26 closed for tested scope; latest report regression covers backend paging and full CSV/PDF exports. Parameter audit covers 88 SQL reports / 302 bindings.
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

- [x] **OPEN-01 / OPEN-10 email settings:** native External Services/SMTP screens, named-field mapping, protected stored passwords, dirty-only guarded updates, validation and desktop/390 px Cancel checks passed six local gates and 24 focused tests. See [Email evidence and action/template connection](BANCRO_EMAIL_CHECKPOINT_20261206.md). Later local SMTP capture and saved-template rules are validated in the email actions checkpoint below; external delivery remains open.
- [x] **Report presentation accepted:** friendly table/PDF headings, compact single-record/empty PDF layout and 13 backend / 15 frontend focused tests passed. The user accepted the reports and requested moving on. See [audit scope and image provenance](BANCRO_REPORT_PRESENTATION_CHECKPOINT_20261206.md).

- [x] **OPEN-01 / OPEN-02 welcome-email local flow:** actual synthetic SMTP capture and all 11 first-login checks passed; 45 selected backend tests, 107 frontend tests and all frontend gates passed. Saved-template rule controls passed 9 local checks; scoped delivery history/retry passed 11 local checks. Styled previews and history/filter/Cancel browser evidence are captured. See [email actions evidence](BANCRO_EMAIL_ACTIONS_CHECKPOINT_20261206.md). Real loan-event worker execution, external provider acceptance and per-attempt SMTP history remain open.

- [x] **OPEN-02 Task Management:** replaced the TODO with the customer-access review queue and popup. All 11 actual local API checks, 6 backend tests, 35 frontend tests and six frontend gates passed. Desktop/mobile Review/Cancel and independent-review controls verified. See [Task Management evidence](BANCRO_CUSTOMER_ACCESS_TASKS_CHECKPOINT_20261206.md). This closes the placeholder scope; broader provisioning and role/office acceptance remain open. Changes remain local, with publication held.

- [x] **OPEN-02 App configuration profile:** persisted native profile editor, live preview, read/update permissions, revision conflict protection and audit passed 6 backend tests, 13 local API checks, 24 UI tests, 13 navigation tests and all build/type/template/style gates. Browser save/reload/Discard and 390 px layout verified. See [App configuration evidence](BANCRO_APP_CONFIGURATION_CHECKPOINT_20261206.md). Customer-app branding/publishing integration remains open.

- [x] **OPEN-02 standard provisioning/access lifecycle:** 33 actual local checks, 21 backend tests, 35 UI tests and production/type/HTML gates passed. Server-side customer-role and office constraints, self-relink denial, optional email clearing, revocation/link release and replacement access validated. All fixtures cleaned and original role restored. Desktop/mobile evidence: [customer provisioning checkpoint](BANCRO_CUSTOMER_PROVISIONING_CHECKPOINT_20261206.md). Exhaustive combinations and channel deployment configuration remain open.

- [x] **OPEN-01 global configuration direct saves:** 25 real local checks, four backend tests, 15 UI tests and production/type/HTML gates passed. Fixed invalid-switch acceptance, number/text validation, wrong error field and null-number readback. Browser save/reopen/Cancel and 390 px validation verified; fixtures removed. See [configuration save evidence](BANCRO_CONFIGURATION_SAVE_CHECKPOINT_20261206.md). Maker-checker approval and Business Date processing remain open.

- [x] **OPEN-02 large review queue:** bounded 250-row scans, bulk scalar user lookup and targeted decisions passed eight backend tests and 18 local checks across 1,212 synthetic requests. Paging/search totals, checker action and branch restrictions, popup/Cancel verified; all fixtures removed. See [queue volume evidence](BANCRO_CUSTOMER_QUEUE_VOLUME_CHECKPOINT_20261206.md).

- [x] **OPEN-01 / OPEN-10 audit trails:** native filters/detail, checker-ID correction, backend paging, full-result CSV and view credential masking passed 16 focused tests, 14 local checks and build/lint/template/style gates. Desktop/mobile screenshots verified. See [audit evidence](BANCRO_AUDIT_TRAILS_CHECKPOINT_20261206.md).

- [x] **OPEN-01 queued email timeline:** append-only worker/retry event recording, scoped paged API and native popup passed 23 backend tests, nine UI tests, nine local API checks and all frontend gates. Desktop/mobile and fixture cleanup verified. See [timeline evidence](BANCRO_EMAIL_TIMELINE_CHECKPOINT_20261206.md). Welcome recovery and real worker/provider acceptance remain open.

- [x] **OPEN-01 / OPEN-10 user administration UI:** shared profile/editor/password popup, Cancel, validation and mobile layout passed 19 focused tests and all frontend gates. See [user administration evidence](BANCRO_USER_ADMIN_CHECKPOINT_20261207.md). Actual save/permission fixture is pending explicit approval after automatic review rejected its role grant.

- [x] **OPEN-01 / OPEN-10 maker-checker configuration UI:** native filtered/paged tasks, changed-only review, Cancel and error/permission safeguards passed 16 focused tests and all frontend gates. Browser read/review/Cancel and 390 px checks passed over 644 task settings; no live setting was changed. See [maker-checker evidence](BANCRO_MAKER_CHECKER_CHECKPOINT_20261207.md). Actual setting approval/execution remains open.

- [x] **OPEN-10 signed-in profile:** native full-width cards/table, actual language, permission-aware link and safe password-popup lifecycle passed 16 focused tests, all frontend gates and desktop/mobile Cancel checks. See [profile evidence](BANCRO_PROFILE_CHECKPOINT_20261207.md). No actual credential was changed.

- [x] **OPEN-01 / OPEN-10 lookup codes and values:** linked native create/edit forms, searchable table and value popups passed 29 focused tests, 18 local API checks, all frontend gates and actual browser create/edit/Cancel/mobile checks. Fixed active-state restoration, wrong-record row indexing and code-delete permission. Fixtures removed. See [lookup evidence](BANCRO_CODES_CHECKPOINT_20261207.md).

- [x] **OPEN-01 / OPEN-10 GL account maintenance:** native create/edit/detail and confirmation popups passed nine backend tests, 29 UI tests, 33 local API checks and all frontend gates. Fixed partial updates, optional clearing and journal-entry relationship checks; owned fixtures removed. See [GL account evidence](BANCRO_GL_ACCOUNT_CHECKPOINT_20261207.md).

- [x] **OPEN-01 / OPEN-10 Accounting Rules:** native directory/editors/detail and confirmation popup passed 33 UI tests, 24 local API checks and all six frontend gates. Fixed empty-tag validation and source-row mutation; browser save/Cancel/mobile and fixture cleanup verified. See [rule evidence](BANCRO_ACCOUNTING_RULES_CHECKPOINT_20261207.md).

- [x] **OPEN-01 / OPEN-10 Activity mappings:** native screens, selection clearing and backend update validation passed 29 UI tests, 3 backend tests and 19 local API checks; browser save/Cancel/mobile and cleanup verified. See [mapping evidence](BANCRO_ACTIVITY_MAPPINGS_CHECKPOINT_20261207.md).

- [x] **OPEN-01 / OPEN-10 Closing Entries:** native directory/editors/detail/popup, calendar-date handling and office filters passed all six gates, 34 UI tests and 21 local API checks; browser save/Cancel/mobile and cleanup verified. See [closure evidence](BANCRO_CLOSING_ENTRIES_CHECKPOINT_20261207.md).

- [x] **OPEN-01 / OPEN-10 Journal Search:** native backend-paged search, system-entry filter and submitted-date fixes passed 14 UI tests, 5 backend tests and 12 read-only API checks; browser paging/filter/reset/mobile verified. See [journal search evidence](BANCRO_JOURNAL_SEARCH_CHECKPOINT_20261207.md).

- [x] **OPEN-01 / OPEN-10 Journal Details:** native transaction and entry popup, guarded reversal confirmation, 20 UI tests, production build, browser/mobile/Cancel and unchanged actual API data verified. See [journal detail evidence](BANCRO_JOURNAL_DETAIL_CHECKPOINT_20261207.md).

- [x] **OPEN-01 / OPEN-10 Journal Posting Forms:** shared native journal creation/frequent postings, exact balance and rule validation passed 34 tests, all six gates, eight local lookup checks and desktop/mobile/Cancel checks. See [posting evidence](BANCRO_JOURNAL_POSTING_CHECKPOINT_20261207.md). Actual financial posting acceptance remains open.

- [x] **OPEN-01 / OPEN-10 Accrual and Provisioning Editors:** native editors/review popups, date/permission/duplicate/uncertainty guards passed 32 tests and all gates; browser/mobile/Cancel and unchanged records verified. See [date action evidence](BANCRO_ACCOUNTING_DATE_ACTIONS_CHECKPOINT_20261207.md). Actual financial execution remains open.

- [x] **OPEN-01 / OPEN-10 Provisioning Workspace:** native backend-paged list/report/journals, review popups and empty-detail API fix passed 45 UI tests, 3 backend tests and 16 API/cleanup checks. See [provision evidence](BANCRO_PROVISIONING_WORKSPACE_CHECKPOINT_20261207.md). Actual calculation requires local criteria; financial execution remains open.

- [x] **OPEN-01 / OPEN-10 Opening Balances:** native paged editor/review, stale-office/currency fixes and exact totals passed 39 UI tests, 15 API/cleanup checks and desktop/mobile validation. See [opening-balance evidence](BANCRO_OPENING_BALANCES_CHECKPOINT_20261207.md). Actual financial migration remains open.

- [x] **OPEN-01 / OPEN-10 account number preferences:** four native linked screens, custom-prefix and clear-prefix fixes pass 33 UI tests, six backend tests, 22 API/cleanup checks and desktop/mobile verification. See [numbering evidence](BANCRO_NUMBER_PREFERENCES_CHECKPOINT_20261207.md). Independent approval/role combinations remain open.

- [x] **OPEN-01 / OPEN-10 External Events UI:** native directory/review, draft-state fixes and safeguards pass 32 UI tests, five API read checks and desktop/mobile verification. See [event controls evidence](BANCRO_EXTERNAL_EVENTS_CHECKPOINT_20261207.md). Actual channel publication/approval remains open.

- [x] **OPEN-01 / OPEN-10 entity mapping UI:** native scope/table/popups, saved-value loading and validation pass 37 UI tests, 11 read endpoints and desktop/mobile checks. See [mapping evidence](BANCRO_ENTITY_MAPPINGS_CHECKPOINT_20261207.md). Actual access-changing writes remain open.

- [x] **OPEN-01 / OPEN-10 Hooks:** native linked forms/popups, dynamic templates and event-selection fixes pass 46 UI tests, 11 API/cleanup checks and desktop/mobile verification. See [hook evidence](BANCRO_HOOKS_CHECKPOINT_20261207.md). External delivery/approval remains open.

- [ ] **Surveys — paused at user request (7 December):** draft UI/backend fixes are parked separately; actual edit still fails on response/question foreign-key deletion ordering. Original source restored and synthetic fixture removed. Resume only when requested.

- [x] **OPEN-01 / OPEN-10 Data Tables:** native linked forms/popups, metadata/rename fixes, 52 UI tests, four backend tests, 16 API/cleanup checks and desktop/mobile verification. See [Data Tables evidence](BANCRO_DATA_TABLES_CHECKPOINT_20261207.md). Empty-schema independent approval is now validated in the 8 December checkpoint; populated schema migration remains open.

- [x] **OPEN-01 / OPEN-10 Roles UI:** native linked forms, draft isolation/review safeguards, 42 UI tests, 21 read/unchanged API checks and desktop/mobile verification. See [role evidence](BANCRO_ROLES_CHECKPOINT_20261207.md). Independent role-description approval is validated in the 8 December checkpoint; exhaustive permission-change combinations remain open.

## Open work (one ID per workstream)

- [ ] **OPEN-01 — Administration:** finish advanced Accounting, System configuration, jobs/services and linked create/edit/error/permission walkthroughs. Complete unavailable two-factor/branding/contact configuration where supported. Synthetic local welcome delivery and saved-template rule controls are validated; styled previews and scoped delivery/retry controls are also validated. External SMTP acceptance, loan-event worker execution, welcome-send failure recovery and its operational history remain open. Queued-message attempt history is now validated at the scope in the timeline checkpoint. Scheduler live list/detail/save/history/execution is blocked locally by HTTP 405 (batch-manager mode disabled); mode was not changed. Configuration, role edit, account-number rule and empty-schema create/edit/delete independent approvals now pass 36 live checks. Business Date real save/approval, Workflow Jobs, COB processing and locked-loan acceptance remain open; direct global configuration saves/validation/permissions now pass; the checked date editor and polling controls are complete.
- [ ] **OPEN-02 — Self service:** finish customer-app branding/publishing integration (persisted organisation-profile settings are validated); finish exhaustive role/office combinations and remaining mobile interactions (large-queue acceptance now passes at 1,212 local requests) (standard real provisioning/update/revoke/replacement and selected branch denials now pass). Review/Keep editing/footer Cancel and profile/editor/directory 390 px width checks passed on 5 December; original roles and linked customer were retained. The earlier transition concern was not reproduced. Unit/mock save tests do not establish real access provisioning acceptance.
- [ ] **OPEN-03 — Products:** optional product combinations, all mobile editor interactions and direct restricted-role API rejection acceptance. Existing standard five-family acceptance remains complete. Automatic approval review blocked empty POST/PUT probes because they could modify records; no bypass or live attempt was made.
- [ ] **OPEN-04 — Teller:** close/reopen, cash variance, external failure/recall and remaining office/role acceptance. Standard local cash allocation/return with independent approval now passes 30 checks; seven invalid-payload checks also pass. Existing withdrawal/context/close-blocking and receipt audit checks remain complete.
- [ ] **OPEN-05 — Payments and reconciliation:** finish maker-checker/provider walkthroughs and exception outcomes. Independently approved requests, rejection/cancellation, account lookup and scoped paging have local implementation/test evidence; remaining external outcomes are not signed off.
- [ ] **OPEN-06 — Customer and loan actions:** finish the remaining action submit/error/permission paths and other account/report export routes. The checked customer dialogs, Make Repayment open/Cancel, schedule CSV and loan report CSV/PDF are complete; these checks do not sign off every financial action.
- [ ] **OPEN-07 — Reports deployment:** deployed Client Listing PDF reproduction/verification (RPT-08), final role/menu checks and deployed acceptance of all migrated reports. Local 48-report migration acceptance is complete.
- [ ] **OPEN-08 — Activity/dashboard deployment:** deployed filtered/scoped totals (ACT-03), verify dashboard metadata and real trend/collection/disbursal data (DASH-01). Local metadata/UI work is included; do not infer deployed success.
- [ ] **OPEN-09 — Authentication and joint accounts:** verify deployed bancro administrator identity/credentials (AUTH-03), deployed MFA/recovery (AUTH-04), and joint-account workflow/visual acceptance (JNT-09). No passwords belong in this document or Git.
- [ ] **OPEN-10 — App-wide design acceptance:** finish every remaining linked form, menu, icon, popup, table, width and desktop/mobile walkthrough. Shared CSS and tab icon inventory are not 100% functional acceptance (UI-01).
- [ ] **OPEN-11 — Quality gates:** resolve broad legacy frontend tests (latest full local run: 115 failures / 2,753; 2,638 pass), finish broader visual acceptance (stylesheet cleanup, production build and selected visual checks now pass), dependency audit (146 findings / 8 critical), and failed backend compatibility/integration rerun (CI-02/CI-03). Focused passing checks do not close these gates.
- [ ] **OPEN-12 — Live integrations:** concurrent end-to-end activation tests, separately named configuration maker/checker permission review, certified NIBSS/NPS/POS credentials/profiles and provider acceptance. No live provider activation was attempted. See BANCRO_SERVICE_CONTROLS_GUIDE.md in backend docs.
- [ ] **OPEN-13 — Release acceptance (deferred):** both checkpoint pushes and deployment workflows succeeded; frontend compatibility findings and backend integration/deployed QA remain open. On 5 December the user requested focusing on non-deployment work.

## Continuation constraints

Use the approved shared theme and preserve existing work. Tick only validated scope; record the evidence with the same OPEN ID rather than creating another duplicate task. Build and test locally before each further push; do not build an executable application JAR/WAR. Share screenshots containing only authorized synthetic local test data. Stop at 1% included Codex allowance remaining; do not use paid credits or redeem resets.

Historical evidence remains in BANCRO_MASTER_TASKS.md (backend) and BANCRO_UI_IMPLEMENTATION_TASKS.md (frontend). Workspace logs/screenshots remain under E:/ChatGPT/Codex/ui-local-validation-20261204. This document is portable and contains no runtime credentials.


# Broader regression checkpoint — 7 December 2026

- [x] Fixed the API resource naming failure by renaming CustomerAppConfiguration to CustomerAppConfigurationApiResource. Endpoint path and behavior are retained. Full provider suite: 1,031 tests passed; no executable application packaging.
- [ ] Full frontend baseline: 1,758 executed, 1,437 passed, 321 failed. Failures are recorded in logs/frontend-regression-failures.json; missing route/input fixtures dominate. No failure is disabled or marked fixed from this inventory alone.


# Provider settings — 7 December 2026

- [x] SMS, file storage and push notification details/edit screens use shared native fields, cards, icons and review popups. Secrets remain hidden and blank secret fields preserve stored keys.
- [x] Named settings validation, changed-field payloads, permission/draft checks, pending and uncertain results pass 34 focused UI tests. Production build and app/spec/HTML/style checks pass.
- [x] Six API schema/readback checks confirm all three configurations remained unchanged after browser validation and Cancel. No credentials entered, provider contacted or configuration saved.
- [x] Desktop validation and review/Keep editing/Cancel verified; mobile storage form fits 390 px. Images 315 SMS validation, 316 mobile storage, 318 final notification review. Loading-state image 314 is not acceptance evidence.
- [ ] Actual configuration save, credential rotation, independent approval and external provider delivery remain unverified.

Evidence: logs/provider-settings-native-results.json, provider-settings-native-recheck-results.json, provider-settings-read-checks.json. Isolated workspace only; publication held. No executable application JAR/WAR built.


# Funds administration — 7 December 2026

- [x] Directory, details, create and edit use shared native layout, card headings, icons, table, fields and review popup. Search/sort/paging/empty states work; guided setup no longer references a nonexistent popover target.
- [x] Required/length validation, changed-only payloads, optional reference clearing, exact permissions, review/draft guards and pending/timeout/uncertain/approval handling pass 36 focused UI tests. Production build and app/spec/HTML/style gates pass.
- [x] Fifteen local API/readback/cleanup checks pass. Browser search, review/Keep editing, actual save, cancelled edit, blank validation and 390 px layout verified. Owned unreferenced synthetic fund removed; original three funds unchanged.
- [x] Images 319 directory, 320 review and 322 loaded mobile form captured. Image 321 was a viewport transition and is not acceptance evidence.
- [ ] Independent maker-checker approval and exhaustive restricted-role combinations remain open.

Evidence: logs/funds-native-results.json, funds-native-recheck-results.json, funds-api-checks.json. Changes isolated and unpublished. No executable application JAR/WAR built.


# Payment Types and workflow safeguards — 7 December 2026

- [x] Payment Types directory/create/edit and review/delete popups use native shared layout, icons, searchable ordered table, pagination and field validation. Delete dismissal no longer dereferences an absent response; ID comparison and final-page removal are stable. System-defined types have no delete control.
- [x] Server rejects missing/blank/overlong names; partial updates preserve omitted fields and permit optional description clearing. Five backend regressions, 39 focused UI tests and production/app/spec/HTML/style gates pass.
- [x] Seventeen actual API/readback/cleanup checks pass. Browser search, negative-position/blank-name validation, review/Keep editing, actual save, edit Cancel and delete Cancel verified. Owned synthetic type removed through API; all original eight types unchanged.
- [x] Desktop/table and 390 px editor evidence: images 324 review, 326 final directory and 327 loaded mobile form. Image 325 was a blank capture and is not acceptance evidence.
- [x] Workflow editor rechecks permission, selected job and reviewed draft before submission; bounded load/save requests and dialog teardown pass 26 focused tests plus build/app/spec/HTML/all-style gates.
- [x] Actual read-only workflow probe and browser show the correct unavailable state: HTTP 405, error.msg.invalid.instance.type. Image 329 is settled evidence; image 328 was a tab transition.
- [ ] Real populated workflow edits, independent approval, scheduler/COB execution and processing-date changes remain unverified: local batch-manager mode is disabled. No server mode, job or date changed.
- [ ] Payment-type independent maker-checker approval and exhaustive restricted-role combinations remain open.

Evidence: logs/payment-types-native-results.json, payment-types-backend-results.json, payment-types-api-checks.json, workflow-local-results.json, workflow-runtime-probe.json. All changes remain isolated/unpublished. No executable application JAR/WAR built.


# Password policy and regression checkpoint — 7 December 2026

- [x] Password requirements use native controls, shared headings/icons and a current/proposed review popup. Discard and review dismissal preserve the active policy.
- [x] 21 focused tests (17 policy, 4 shell), production build and app/spec/HTML/style gates pass. Permission, draft, pending, timeout and approval guards covered.
- [x] Desktop review and 390 px layout verified in the in-app browser; document width equals viewport width. API readback confirms all policies unchanged and policy 3 remains active. Images 330–332 captured.
- [x] Repaired 43 existing regression tests with explicit parent-route and resolved-data fixtures; 22 and 21 focused tests pass without suppressing templates/lifecycle.
- [x] Full frontend regression rerun completed: 1,863 executed, 1,592 pass, 271 fail (previously 321 failures). This is a measured baseline, not a complete regression pass.
- [ ] Remaining 271 frontend failures require diagnosis and repair.
- [ ] Remaining administration forms and independent workflow/approval execution remain open. Password-policy mutation was not performed.

Evidence: logs/password-policy-native-results.json, password-policy-readback.json, parent-route-regressions-results.json, resolved-route-regressions-results.json and frontend-full-regression-results.json. Work remains local and unpublished. No application JAR/WAR built.


# Currency, operating calendar and regression checkpoint — 7 December 2026

- [x] Currency directory and editor use native shared controls, search/sort/paging, draft additions/removals, a review popup, and permission/pending/uncertainty guards. No immediate save when a selection is changed.
- [x] Currency API: nine checks pass, including a temporary EUR addition/readback/removal and exact restoration of the original NGN/USD configuration. No balances modified.
- [x] Working Days uses native weekday controls, an explicit current/proposed review, empty-week prevention, strict supported recurrence parsing, exact update permission and guarded saves. Locale and mandatory recurrence retained in requests; separate holiday flag preserved.
- [x] Working-day API: eight checks pass. Invalid recurrence uses the existing 403 data-integrity response; other validation failures use 400. An unchanged-policy update and complete readback pass. No scheduling values changed.
- [x] 66 focused UI tests (32 currency, 30 calendar, 4 shell), production build, app/spec lint, HTML and styles pass. Final mobile selector refinement passed style lint and browser review. Desktop and 390 px layouts verified; final images 334 review, 336 desktop, 339 calendar review, 340 mobile calendar, 341 final calendar, 342 final mobile currencies.
- [x] Seven more legacy test fixtures repaired using actual component inputs and locale configuration. Eight navigation/dynamic-form tests pass. Fixed a real centre-navigation bug reading meeting details from the summary instead of centre data.
- [x] Backend compilation and all 1,036 regression tests pass, with application JAR/WAR tasks excluded.
- [ ] Full frontend regression is not yet green; use the latest full-suite results, not the focused test count.
- [ ] Remaining administration forms and independent maker-checker/workflow execution remain open. Changed working-day policy execution was deliberately not performed.

Evidence: logs/working-calendar-native-results.json, currencies-api-checks.json, working-calendar-api-checks.json, navigation-regressions-results.json and backend-results.json. Changes remain in the local validation workspace; publication hold remains in force.


# Office administration checkpoint — 7 December 2026

- [x] Office create/edit/profile use native shared fields, headings, icons, review popup and responsive section navigation. API date arrays render correctly; the historical opening-date floor was removed.
- [x] Frontend and backend enforce the actual 50-character office-name storage limit. Partial updates preserve omitted values and allow external reference clearing.
- [x] 42 focused UI tests, four backend validation tests, production build and app/spec/HTML/style gates pass. Permission, identity, draft, timeout, pending and approval guards covered.
- [x] Seventeen API/readback/cleanup checks pass. Browser review/Keep editing, Discard, required-name validation, saved profile and 390 px layout verified. Owned unreferenced synthetic office removed; all 17 original offices unchanged.
- [x] Image evidence: 343 review popup, 344 saved profile, 345 mobile editor.
- [ ] Independent office maker-checker approval and exhaustive restricted-role execution remain unverified.
- [ ] Remaining administration forms, broader regression failures and workflow execution remain open. Latest completed full frontend run: 1,661 pass / 262 fail; subsequent focused fixes do not constitute a full-suite pass.

Evidence: logs/office-native-results.json, office-backend-results.json, office-api-checks.json. Local validation workspace only; publication hold remains. No application JAR/WAR built.


# Employee administration and notes regression checkpoint — 7 December 2026

- [x] Employee create/edit/profile use native shared fields, icons, review popup, status and responsive layout. Custom data forms remain attached to employee profiles.
- [x] Correct API date-array conversion, historical joining dates, international names, server length limits, optional mobile clearing and partial updates. Required names/date/office and permission/review/pending/uncertainty guards covered.
- [x] 42 focused employee/shell tests, production build and app/spec/HTML/style rechecks pass. Updated shell expectations ensure one heading on employee forms.
- [x] Eighteen local API/readback/cleanup checks pass. Actual browser review/save, blank-name validation, Discard and 390 px layout verified. Owned unreferenced employee removed; all 63 original staff unchanged. Images 346 review, 347 saved profile, 348 mobile editor.
- [x] Fixed note callback context so customer/group/loan/savings notes retain parent services and authenticated author. Shared and centre edit/delete dialog dismissal no longer dereferences an absent result.
- [x] Six legacy authenticated/resolved fixtures repaired. 23 focused notes/home tests pass using actual child templates and permission directives; add/edit/delete callbacks and dialog cancellation covered. No live notes mutated by these unit checks.
- [ ] Employee independent approval, exhaustive restricted-role combinations and attached custom-form save combinations remain unverified.
- [ ] Broader frontend regression is still open; a new full run is required after these focused repairs. Remaining administration forms and workflow execution remain open.

Evidence: logs/employee-native-results.json, employee-recheck-results.json, employee-api-checks.json, notes-regressions-results.json. Local-only changes; publication hold remains. No application JAR/WAR built.


# Holiday administration and user permission checkpoint — 7 December 2026

- [x] Holiday create/edit/details now use native fields, office search/selection, review dialogs, icons, shared card styling and responsive layout. Active-field restrictions, date ordering, repayment modes, required fields, partial updates and uncertainty handling covered.
- [x] Fixed backend holiday validation: blank names, description lengths, reversed ranges and unknown repayment modes; partial updates now report validation errors even when no offices array is supplied.
- [x] 45 focused holiday/shell tests, six new backend holiday tests, production frontend build and app/spec/HTML/style checks pass.
- [x] Twenty local holiday API/readback/cleanup checks pass. Browser review, Discard, action Cancel, blank-name validation and 390 px layout verified. The owned holiday was never activated and was soft-deleted through the API; original calendar unchanged. Images 349, 350 and 352.
- [x] Explicitly approved temporary READ_USER-only role/user test completed: authorized read succeeds, forbidden profile update returns the backend field-permission error and leaves data unchanged. Administrator partial/profile saves and optional-email clearing retain role and office; empty roles rejected.
- [x] Actual browser Save and Cancel verified. Sixteen API/readback/cleanup checks pass. Temporary user and role deleted, original 34 users and nine roles restored exactly. Previous approval blocker is resolved for this specific test. Image 353.
- [x] Full backend regression: 1,046 tests pass. No application JAR/WAR built.
- [ ] Full frontend regression: 1,797 pass, 250 fail out of 2,047. Twelve fewer failures than the preceding run; failure inventory regenerated. Broader fixture and workflow repairs remain open.
- [ ] Actual holiday activation/schedule processing, independent maker-checker execution and exhaustive restricted-role combinations remain unverified.
- [ ] Remaining administration forms still open. Surveys, reports and deployment work remain outside the current scope.

Evidence: logs/holiday-recheck-results.json, holiday-api-checks.json, user-admin-native-local-results.json, backend-results.json and frontend-regression-failures.json. Changes remain local; publication hold remains.


# Entity checks and routed custom-data checkpoint — 7 December 2026

- [x] Entity-check directory and creation form use native controls, consistent tables, icons, responsive layout and review/removal popups. Search, sort, pagination, empty states and loading/error states covered.
- [x] Fixed positional entity mapping: the API includes staff and other entities between supported entries. Labels now use stable identifiers. Changing entity clears status, table and product; cross-entity selections are rejected. Optional all-product scope is supported explicitly.
- [x] Permission, review integrity, duplicate submission, system-defined removal, timeout/uncertain-result and pending-approval guards covered. Forty-three focused entity/shell tests pass.
- [x] Seventeen real local API/readback/cleanup checks pass, including unsupported combinations, duplicate requirements and unauthenticated reads. Browser review, Keep editing, entity reset, Discard and removal Cancel verified. Mobile document width equals viewport width at 390 px. Images 354–356.
- [x] Owned requirement and empty evidence table removed; original requirement directory and data-table registry restored exactly. No customer/account status transition was executed.
- [x] Repaired fourteen routed custom-data fixtures and fixed empty-schema crashes / first-column-only multi-row detection. Forty-two regression tests use the actual single-row and multi-row renderers and verify rendered values, inherited identifiers, reordered id columns and empty schemas. Global test setup unchanged.
- [x] Production frontend build and app/spec/HTML/style checks pass for this checkpoint.
- [ ] Full frontend regression must be rerun after this batch. Most recent full result before this batch: 1,797 pass / 250 fail. Remaining administration forms and independent workflow execution remain open.

Evidence: logs/entity-and-datatable-final-results.json, entity-check-api-checks.json, datatable-route-regressions.log. Local workspace only; publication hold remains. No application JAR/WAR built.


# Provisioning criteria and Fund mapping checkpoint — 7 December 2026

- [x] Four provisioning-criteria routes use the agreed native controls, tables, icons, product selection and category/review/removal popups. Saved arrears categories are ordered by age. Responsive layout checked at 390 px.
- [x] Corrected create/update/delete permission identifiers, persistent category identifiers, explicit product assignments on updates and return navigation. Empty/invalid ranges, overlaps, negative/nonfinite values, duplicate submissions, approval and uncertain outcomes covered. Fifty-two focused criteria/shell tests pass.
- [x] Nineteen real criteria API/readback/cleanup checks pass. Browser save persisted the reviewed name, preserved the single selected product and original bands; Cancel preserved category/removal state. Owned criteria removed and original empty directory restored. No provision job or financial posting executed. Images 357–359 (taken before the final 24 px card-spacing adjustment).
- [x] Fund mapping uses native optional filters, multi-status/product/office selection, correctly mapped Overpaid/Closed labels, range validation, stale-result notice and paginated/sortable aggregate table. It is a read-only loan summary, not an allocation-writing workflow. Existing hidden menu flag is unchanged.
- [x] Thirty-nine focused Fund mapping/shell tests and sixteen read-only API checks pass. Group counts checked independently against local SQL; status, product/office, date and amount/percentage filters verified. Browser search, stale warning, reset and empty results pass. Mobile document width is 390 px at a 390 px viewport. Images 360–361.
- [x] Production frontend build, app/spec/HTML checks and scoped styles pass after final changes. No application JAR/WAR built. No actual source-repository edits, commit, merge or push.
- [ ] Full frontend result before Fund mapping: 1,923 pass / 233 fail (2,156 total), improved from 1,797 pass / 250 fail. Must rerun after the next completed batch; remaining failures are not marked closed.
- [ ] Remaining administration forms, independent maker/checker workflow and broader permission/regression checks remain open. Surveys and accepted reports remain outside the current scope.

Evidence: logs/criteria-native-results.json, criteria-api-checks.json, fund-search-native-results.json, fund-search-api-checks.json, frontend-regression-failures.json. Backend last full result remains 1,046 passing; no backend code changed in these two form batches.


# Account-tab regression checkpoint — 7 December 2026

- [x] Repaired eleven parent-route fixtures with real populated and empty account-tab rendering. Tests cover fixed/recurring deposit transactions and rate charts, share transactions/charges/dividends, loan rates/delinquency/original schedule/account details. Twenty-nine focused tests pass without replacing templates or suppressing schema errors.
- [x] Fixed share transaction received/returned amount: `transaction.amoun | formatNumbert` now uses the actual API `amount` and registered `formatNumber` pipe. Nonzero and zero formatting covered. Existing local synthetic share account 1/client 1090 displays NGN 10.00; screenshot 362. No account transaction or approval executed.
- [x] Production frontend build and app/spec/HTML checks pass. Full regression: 1,987 passing / 221 failing out of 2,208 tests (previous 1,923 / 233). Full suite remains open.
- [ ] Browser review exposed pre-existing untranslated `labels.*` text, legacy share-account header and horizontal overflow. These broader share-page visual gaps are recorded, not marked closed by this amount correction; current user scope remains administration forms and workflow/regression checks.
- [ ] Remaining administration forms and independent workflow/permission checks remain open. Publication hold continues; no executable JAR/WAR built.


# Standing-instruction history checkpoint — 7 December 2026

- [x] Native optional filters, shared headings/icons/table, responsive layout and backend pagination replace the legacy history form. End dates include the chosen day by converting to the API exclusive upper bound.
- [x] Client-ID precedence, source-type reset, invalid IDs/dates/options, stale results, duplicate reads, timeouts, permission revocation and malformed responses covered. Thirty-eight focused tests pass, including actual populated-row rendering and opening/closing the real execution-details dialog.
- [x] Fifteen read-only local API checks pass. Empty local history independently confirmed in SQL; paging, optional filters and unauthenticated denial checked without creating or executing a standing instruction.
- [x] Browser search/reset, negative-ID/reversed-date blocking and source-account reset verified. At 390 px, document width is 390 px. Images 363 desktop and 364 mobile; desktop captured before final field-height alignment.
- [x] Production frontend build, app/spec/HTML/style checks pass. No application JAR/WAR built. Local workspace only, publication hold remains.
- [ ] Populated live execution history is unavailable in the local database; populated rendering/dialog checks use synthetic unit fixtures. Actual execution and independent approval are not claimed complete.
- [ ] Remaining administration forms and broader regression/workflow checks remain open. Last full frontend result: 1,987 pass / 221 fail; last backend result: 1,046 pass.


# Bulk loan reassignment UI checkpoint — 7 December 2026

- [x] Native office/officer/date fields, shared cards/table/icons, searchable paged account list and review popup replace the legacy form. Date defaults to business date, not workstation date.
- [x] Fixed stale selections after office/source-officer changes and group checkboxes that previously never added loans. Client/group loans are deduplicated; selection survives filtering and excludes IDs outside the current account list.
- [x] Forty-six focused tests pass: real group-checkbox and popup rendering, Keep editing, exact reviewed request, distinct destination, invalid dates, permissions, delayed response races, duplicate submission and uncertain outcomes. A command ID is not presented as proof of completed assignment.
- [x] Eleven local API checks pass: office/loan ownership verified against SQL, populated/other-office templates, unauthorized reads and backend empty-selection rejection. Every original loan-officer assignment remains unchanged.
- [x] Browser review/Keep editing, search, future-date blocking and office reset verified. Mobile document width equals 390 px viewport. Images 365 review, 366 accounts, 367 mobile. Production build and app/spec/HTML/styles pass.
- [ ] Successful reassignment and independent maker-checker approval remain unverified. No successful assignment or financial transaction was submitted during this checkpoint.
- [ ] Other administration forms and broader regression checks remain open. Changes remain local; no source-repository copy, commit, merge, push or application JAR/WAR.


# Ad-hoc query administration checkpoint — 7 December 2026

- [x] Directory, create, edit and details routes use shared native controls, headings, icons, paginated directory and review/removal popups. Mobile width verified at 390 px. Images 368–370.
- [x] Fixed backend activation parsing and custom-interval validation. Eight backend tests pass. UI preserves optional values and custom schedules, validates lengths/days, locks duplicate/uncertain writes and checks permissions and record identity after review.
- [x] Fifty-one focused UI/shell tests pass, including real review popup. Production frontend build and app/spec/HTML/style checks pass.
- [x] Twenty-one local API/browser-readback checks pass. Browser-reviewed name saved; zero interval blocked; discard and removal cancellation preserved original values. Owned inactive query deleted and exact empty baseline restored.
- [ ] Scheduled execution, independent approval and external email delivery remain unverified. No query executed, destination table created or email sent. Saving an email address does not itself send email with this scheduler.
- [ ] Remaining administration forms and broader regression/workflow checks remain open. Last full frontend result: 2,062 passing / 220 failing (2,282 total). Backend full rerun is in progress.

Local workspace only; publication hold continues. No source-repository copy, commit, merge, push or application JAR/WAR.


# Investor administration and backend regression checkpoint — 7 December 2026

- [x] Investor transfers use native reference/date filters, backend pagination, shared headings/icons/table, detail and cancellation popups. Fixed ignored settlement filters by mapping them to the API submittedFromDate/submittedToDate fields, which filter settlementDate. Effective bounds describe actual start/end semantics. Future settlement dates remain searchable.
- [x] Forty-six focused UI/shell tests pass, including populated detail rendering with zero balances, real popup dismissal, stale filters, invalid dates, page bounds, permissions, changed reviewed records, duplicate prevention and uncertain cancellation outcomes.
- [x] Thirteen read-only local API checks pass. Empty baseline independently confirmed with SQL; supported filters/paging and malformed-date/unauthenticated rejection verified. No transfer created or cancelled.
- [x] Browser search/reset and reversed-date blocking pass; mobile document width is 390 px. Images 371–372 show the first layout and 373 the final desktop spacing. Production build and app/spec/HTML/style checks pass.
- [x] Full backend regression after ad-hoc corrections: 1,054 tests passed, zero failures/errors/skips. Application packaging disabled.
- [ ] Populated live investor transfers, cancellation execution and independent approval remain unverified. Current local permission catalog contains no ASSET_OWNER permission rows; ALL_FUNCTIONS is present, but dedicated cancellation-role configuration is not validated. No permission grants were changed.
- [ ] Remaining cashier/teller, SMS and other administration review, full frontend regression and independent workflow checks remain open. Last full frontend result remains 2,062 passing / 220 failing until rerun.

All edits remain isolated locally. No source-repository copy, commit, merge or push.


# Cashier assignment checkpoint — 7 December 2026

- [x] Directory, create, edit and details use native controls, shared headings/icons/table, review/removal popups and responsive layout. Client-side pagination reflects the existing all-results endpoint. Images 374–378; mobile document width equals 390 px viewport.
- [x] Sixty-three focused UI/shell tests pass. Production build, app/spec/HTML/style checks pass. Corrected office-name fallback and mismatched edit-response identity handling.
- [x] Eleven backend tests pass for required full-day flags, ordered dates, valid daily clocks and legacy full-day-to-part-day transitions. Corrected start-hour parsing and zero padding.
- [x] Browser create and edit persisted the exact reviewed notes/hours. Keep editing, discard and removal cancellation preserve records. Creation uses verified directory readback because the API returns resourceId without subResourceId; update returns both. Initial test assumed a different create response: its failed assertion remains in cashiers-api-checks.json as diagnostic evidence, not a failed creation.
- [x] Nineteen initial API checks passed; thirteen final workflow/readback/cleanup checks passed. Owned cashier, inactive teller and staff removed; original staff/teller/cashier/cash-transaction row hashes and counts restored exactly. No login granted and no cash transaction executed.
- [ ] Cross-teller backend identity checks, teller parent screens, allocate/settle/transactions forms, SMS and other administration checks remain open. Independent approval and financial execution are not claimed complete.
- [ ] Full frontend/backend regressions still require rerun after this batch. Last full results: frontend 2,062 pass / 220 fail; backend 1,054 pass before these eleven new tests.

Local workspace only. No actual source-repository copy, commit, merge, push or application JAR/WAR.


Current combined Excel/prior-work review: [Consolidated remaining work](BANCRO_CONSOLIDATED_REVIEW_20261207.md). Use its latest counts and deduplicated scope; new Excel implementation is not marked complete.


## Fixed-deposit deletion, funding and command popup — 7 December 2026

- [x] FD-02 backend: reproduced HTTP 500 from the outgoing funding association foreign key. Pending-application deletion now removes only that link inside the existing transaction. Four backend tests pass; local deletion and preservation checks pass. Closed-account deletion correctly returns HTTP 400. The initial assertion expected 403; the diagnostic failure is retained and the corrected state check passed.
- [x] FD-04 funding checks: validate available funds before recording a top-up, including enforced reserves, both hold balances and permitted overdraft. Posting rechecks under an account lock. Blocked debits, wrong customer/currency and ineligible funding accounts are rejected. Available funds are shown and checked in the popup. Local insufficient-funds rejection creates no event and changes no balance; a subsequent valid top-up works and replay posts once.
- [x] FD-07 Bancro commands: native controls, consistent icons/headings, persistent input/errors, duplicate prevention, request ID, timeout/uncertain-outcome lock, and individual accounting-batch outcome checks. Request now executes inside the dialog. Failed posting remains visible and directs the user to history/retry rather than encouraging a duplicate movement.
- [x] FD-08 Bancro command dates: default/cap at tenant business date (3 December 2026), respect activation/maturity, and return distinct server messages. Browser future-date rejection and cancellation verified.
- [x] FD-05 top-up portion: resulting principal is bounded by product minimum/maximum on server and form; the increment itself is not incorrectly treated as an opening deposit. Boundary unit tests pass. Create/modify validation remains open.
- [x] 26 focused UI tests, 21 focused fixed-deposit backend tests plus four deletion tests pass. Production frontend build and app/spec/HTML/style checks pass. Sixteen funding/ledger/local final checks pass, in addition to deletion checks. Journal debits equal credits; exactly one funding debit/FD credit occurred. Pre-existing account balance/state hashes are unchanged.
- [x] Desktop and mobile popup preview/Cancel verified. Corrected the mobile negative-margin overflow; 390 px document/viewport, no overflowing popup elements. Screenshots 382 desktop and 383 final mobile supersede earlier 379–381 drafts. No financial command submitted through the browser.
- [ ] FD-02 UI: deletion popup is implemented with server errors retained and five focused deletion/cancellation behaviors covered by tests; actual browser cancellation and returned-list review still need evidence before full UI closure.
- [ ] FD-01: both clean premature-close modes and the adjusted/top-up transfer case returned 200 locally. The reported HTTP 500 remains unconfirmed for the source workbook conditions. Prepaid-interest/clawback and closure-preview coverage remain open.
- [ ] FD-03 event history/safe cancellation; FD-05 opening/edit bounds; FD-06 and FD-09–15 display/forms; corporate/joint entries; previous administration/regression/workflow work remain open. No full application-wide sign-off.

Evidence: logs/fd-deletion-backend-results.json, fd-deletion-local-results.json (six passes plus the original status-code expectation), fd-deletion-final-results.json (two passes), fd-funding-backend-results.json, fd-command-ui-results.json, fd-funding-local-results.json (ten passes), fd-final-local-results.json (six passes), shared-ui-build-results.json. Owned synthetic financial records remain auditable under marker FDReview 1796643279; pending application 64 was removed, accounts 65–67 were prematurely closed, funding 63 remains. Original financial records were not changed. No SQL purge of financial evidence.

All work remains in the isolated workspace. Actual backend repository is clean; actual frontend retains only its pre-existing untracked prepare-product-layout.mjs and validation/. No copy, commit, merge, push or application JAR/WAR. Included allowance remaining: 61%; credit balance unchanged at the last read.


## Excel fixes: deposit forms and customer readback checkpoint — 7 December 2026

This checkpoint supersedes the older open flags only for the validated scopes below.

- [x] FD-02 UI: deletion confirmation/Cancel and returned customer account list verified in the browser. Temporary pending accounts 68/69 removed through the API after ownership/state checks; original account hashes restored. Images 386 and 392.
- [x] FD-05 opening/edit bounds: backend and native forms enforce product minimum/maximum, inclusive boundaries and supported period units. Twelve local API checks pass, including rejected changes preserving the existing amount/funding link. Four amount-bound unit tests pass.
- [x] FD-06 principal display: original deposit and current principal are separate; closed and zero-principal states tested.
- [x] FD-10 funding restoration: corrected malformed linkedAccount association request and asynchronous option-loading race. Saved funding appears on edit; failures retain selection and prevent premature continuation. Image 388.
- [x] FD-11 transaction currency: actual currency codes replace the fixed dollar presentation; NGN/GBP/zero tests pass.
- [x] FD-12 invalid period: unsupported unit 5 removed from backend templates and rejected by forms/API; units 0–3 retained.
- [x] FD-13 display portion: open-ended periods and unrestricted amounts are readable in chart, stepper and preview; zero boundaries are retained. Focused rendered-template tests pass. Broader slab financial calculations are not newly certified.
- [x] FD-14 textual status and FD-15 Product column labels implemented and tested; pending summary and customer account directory inspected in browser. Images 385 and 392.
- [x] Deposit verification: 37 display UI tests, 30 forms/service UI tests and 27 fixed-deposit backend tests pass; relevant lint/styles and production frontend build pass. Native terms form verified at 390 px without document overflow. Images 389 and 391.
- [x] Latest customer/slab batch: 18 focused UI tests and app/spec/HTML checks pass, covering string telephone values, separate incorporation/expiry dates, nullable corporate data, self-link UI rejection, corrected incorporation label, and slab labels. Future expiry dates are no longer incorrectly capped at business date.
- [ ] CO-04 corporate readback: local synthetic creation exposed backend omission of clientNonPersonDetails. Correction added; server/API and full visual round-trip validation still pending. Owned pending client 1117 and temporary Constitution value 24 retained for that validation and must be cleaned afterward.
- [ ] CO-02 backend self-link guard: focused backend tests pass; actual API rejection remains to be verified with the owned corporate fixture.
- [ ] FD-01 remaining closure conditions; FD-03 event history/safe cancellation; FD-09 transaction/journal/reversal; corporate activation gate, audited party changes, typed identification/documents, account-route correction, and joint onboarding remain open.
- [ ] Latest production build after customer/slab changes, full regressions, remaining prior administration and workflow checks remain open. Previous full frontend result remains 2,062 pass / 220 fail, not a current complete pass.

Evidence: logs/fd-display-ui-results.json, fd-forms-ui-results.json, fd-funding-backend-results.json, fd-bounds-fixture.json (cleaned and original hashes verified), workbook-customer-ui-results.json, kyc-self-backend-results.json, shared-ui-build-results.json. Screenshots 385/386/388/389/391/392 are final evidence; superseded drafts are not sign-off evidence.

All edits remain isolated locally. No actual repository copy, commit, merge or push. No application JAR/WAR. Included allowance: 59% remaining; credits unchanged at 785.3042935000.

### Corporate readback test result — 7 December 2026
- [x] Corporate readback correction compiles and three backend tests pass: persisted corporate fields survive response copying, missing optional data does not invent values, and out-of-hierarchy access cannot query extra details. The first test run exposed a test-only Java date serializer configuration issue; corrected and rerun successfully.
- [x] Production frontend build passes after the latest customer and slab changes.
- [ ] Corporate live API/browser round-trip and owned fixture cleanup remain pending; the running backend has not yet been restarted with the readback correction. Do not mark CO-04 closed yet.
Evidence: logs/corporate-readback-backend-results.json and logs/shared-ui-build-results.json.


## Corporate profile, edit and preservation validated — 7 December 2026

- [x] CO-04: backend client detail retrieval now restores persisted non-person details after hierarchy authorization. Corrected the unrelated savings-product-name response that incorrectly contained the client ID. Three backend tests pass, including forbidden hierarchy and absent optional values.
- [x] CO-04 profile/edit: company constitution, business line, incorporation number/date/expiry and remarks appear in the profile. Edit uses grouped native controls with consistent headings/icons, date validation, duplicate-submit protection, persistent errors and response identity checking. Imported null details are safe. Browser save/reopen preserved exact remarks and all company fields; Cancel returns to the profile.
- [x] CO-05 string phones and CO-07 incorporation spelling: leading zero survives API create/update and the real edit-form round trip; create/edit input tests cover zero and plus prefixes. Existing damaged phone records were not guessed or rewritten.
- [x] CO-02 prevention: server rejects self-links without inserting a related-party row; UI filters/rejects self selection. Existing self-link remediation remains part of CO-03, not silently deleted.
- [x] 27 customer/profile/KYC/slab UI tests, app/spec/HTML/style checks and production frontend build pass. Three corporate backend tests and two KYC-focused backend tests pass. Six local corporate API checks and six final readback/cleanup checks pass.
- [x] Responsive form verified at 390 px document/viewport width. Images 398 corporate profile, 399 native edit desktop and 397 mobile are final evidence. Image 394 documents restored data in the earlier form; 395 was superseded after the missing incorporation icon was corrected.
- [x] Owned pending customer 1117 and temporary Constitution value 20 under code 24 removed through APIs. Original customer identity/phone/state hashes and the initially empty Constitution list restored. The initial fixture incorrectly tracked parent resourceId 24 as the value ID; corrected from the actual subResourceId 20 before update/cleanup. No unrelated lookup removed.
- [ ] CO-01 activation prerequisites, CO-03 audited relationship changes/remediation, CO-06/ER-01/02 typed identifiers and evidence, CO-08 savings alias/unknown-route shell, ER-03 joint onboarding remain open.
- [ ] FD-01 closure scenarios, FD-03 event history/recovery and FD-09 transaction/journal/reversal checks remain open. Review discovered the legacy event reversal changes journals/event status without reversing native savings transactions; do not treat this as a safe general undo until corrected/guarded.
- [ ] Prior remaining administration, independent workflows and full regression remain open. No claim that all workbook issues or all pages are complete.

Evidence: logs/workbook-customer-ui-results.json, corporate-readback-backend-results.json, kyc-self-backend-results.json, customer-workbook-final-results.json, customer-workbook-cleanup-results.json and shared-ui-build-results.json. All source changes remain isolated; no actual repository copy, commit, merge, push or application JAR/WAR.

- [ ] Next after current fixed-deposit/journal validation: redesign Products > Charges > Create (user screenshot 7 December). Add clear page title, compact responsive layout, consistent native fields/buttons/icons; test conditional fields for each Charge Applies To option, validation, save/cancel and edit readback. No completion claimed yet.


## Deposit history, journal readback and navigation checkpoint — 7 December 2026

- [x] FD-03 history portion: event date/amount, accounting and native posting status, error outcome, journal links and bounded pages are visible. Recovery targets the selected event and respects read/update permissions. Posted, partially synced, reversed and rate-change events cannot use unposted cancellation.
- [x] FD-09 safety portion: server rejects journal-only reversal of native savings movements on both command routes. Reason/date constraints and account hierarchy checks apply. Nested transaction validation now preserves the intended validation response rather than returning an unexpected commit/HTTP 500 error. Seven local checks preserve all balances, savings transactions, journals and event states.
- [x] FD-09 journal readback: unlinked Bancro journals no longer crash transactionDetails=true or invent a native savings ID from digits in the journal reference. Actual joined native IDs are retained. Nine focused backend tests and five local journal checks pass; the real browser link opens BFD-11 with two balanced NGN 100 entries. Image 406.
- [x] CO-08 navigation: the savings general bookmark redirects to its transactions; unknown routes keep the authenticated shell, sidebar and a usable recovery page. Four focused route tests pass; desktop and 390 px mobile inspected without document overflow. Images 403/404.
- [x] Full backend regression: 1,112 tests across 191 suites pass, zero failures/errors/skips. No application JAR/WAR was built.
- [ ] FD-03 live unposted cancellation/retry workflow and FD-09 coordinated native financial undo remain open. Guarding unsafe reversal is not implementation of coordinated undo.
- [ ] FD-01 prepaid-interest/clawback closure scenarios, corporate activation prerequisites, audited relationship changes, typed identification/evidence, joint onboarding and prior administration/workflow checks remain open. Savings account header/actions still need design review.
- [ ] Full frontend regression remains open: diagnostic no-coverage run executed 2,500 tests, 2,291 passed and 209 failed. The coverage-enabled attempt disconnected before results; it is not counted as passed. Failure manifest: logs/frontend-regression-failures-20261207.json. No failing tests suppressed.
- [ ] Next queued screen: Products > Charges > Create, including conditional fields and save/cancel/readback. User also reported malformed deposit Actions menu; record visual closure separately after updated build verification.

Evidence: logs/fd-recovery-ui-results.json, fd-funding-backend-results.json, fd-recovery-local-results.json, journal-readback-backend-results.json, fd-journal-readback-local-results.json, workbook-navigation-results.json, backend-results.json and shared-ui-build-results.json. Image 405 shows current event history; 406 confirms journal navigation. Earlier 400/401 history captures are superseded. Everything remains in the isolated workspace; no actual-source copy, commit, merge or push. Included allowance last read: 56% remaining; credits unchanged at 785.3042935000.

- [x] Fixed-deposit Actions menu: repeated disabled reasons grouped once above compact icon rows; available actions sorted first, programmatic disabled-action guard added. 46 focused UI tests, app/spec/HTML/style checks and production build pass. Desktop image 407 and final mobile image 409 validated at 390px document/viewport with a 350px menu. Image 408 is superseded after viewport capture refresh. Charges remains next; no source publication.


## Charges screen completion — 7 December 2026

- [x] Charges create/edit use the shared native workspace layout, labeled conditional fields, consistent icons, responsive spacing and persistent validation errors. Loan, savings, client and share charge branches tested.
- [x] Edit restores recurring month/day, interval, tax, caps and zero-valued payment/frequency options. Incompatible choices clear when the charge type changes; currency precision revalidates immediately. Uncertain saves block duplicate retries.
- [x] Details display recurring month/day and intervals; directory displays Fee/Penalty and Active/Inactive text.
- [x] Validation: 22 focused real-template tests, application/spec lint, HTML validation and final SCSS lint passed. Production frontend build passed. Initial stylesheet formatting failure was corrected with Prettier then stylelint; no tests suppressed.
- [x] Local API: 28 create/edit/readback checks plus 24 browser-save/cleanup checks passed. Seven inactive synthetic definitions removed through the API after evidence capture. Existing charge definitions and all financial record hashes unchanged.
- [x] Browser create, edit, reopen, Cancel and 390 px mobile checked. Images 410/411 (forms), 413 (mobile), 414 (saved details), 415 (directory). Image 412 is desktop and is not mobile evidence.
- [ ] Remaining Excel scopes stay open: FD failed-event recovery, prepaid-interest closure, coordinated undo, corporate activation/relationship changes, entity identifiers/evidence and joint onboarding. Prior broader regression/workflow items remain open.

Everything remains local in the isolated workspace; no actual-source copy, commit, merge or push. No application JAR/WAR built. Allowance: 54% remaining; credit balance unchanged at 785.3042935000.


## Excel recovery workflow checkpoint — 7 December 2026

- [x] FD-03 failed-event recovery: owned deposit 71 and payout 70 reproduced failed payout, cancellation, new movement, payout activation and selected-event retry. Nineteen local checks pass. Failed posting rolls back all financial changes and is excluded from principal; cancellation remains in history; cancelled retry preserves its terminal state; corrected retry pays once; replay preserves exact balances, journals and event audit.
- [x] Retry validation now occurs before failed-posting bookkeeping. Reversed/max-retry events cannot have their audit rewritten by an invalid retry; completed events return without replay. Five new backend tests pass. Full backend checkpoint after this fix: 1,117 pass, zero failures/errors/skips. Later prepaid-closure changes require a fresh regression.
- [x] Event history displays the final cancellation reason instead of its stale posting error. Focused UI, lint, HTML/style checks and production frontend build pass. Final image 417 supersedes 416.
- [ ] FD-01 newly reproduced: prepaid-interest closure retains prior NGN 0.50 withholding and adds NGN 0.03, leaving net proceeds NGN 0.50 below the recalculated-tax policy. Preview also excludes final tax. Owned account 72/event 14 retained as evidence; no historical financial rows purged. User explicitly selected recalculation of total tax on earned interest with adjustment of prior withholding. Implementation and new settlement validation in progress; NOT closed.
- [ ] Savings account page added after Excel fixes: replace legacy profile image/header, format balances, compact summary cards, consistent tabs/Actions/table and responsive layout. User targets a push today; no publication performed during this checkpoint.
- [ ] Excel count: 17/26 entries closed for tested scope, 9 remain open/partial. CO-02 existing self-link remediation remains open with CO-03; CO-06 overlaps ER-01/02. Broader prior workflow/admin/regression items remain open.

Synthetic account 71 remains active with NGN 900 principal, payout 70 has NGN 100. They are retained as auditable financial test evidence. Original unrelated accounts preserved. No application JAR/WAR built.


## Prepaid closure tax and native preview checkpoint — 7 December 2026

- [x] Implemented the user's explicit tax rule: recalculate total withholding on earned interest at premature closure and adjust prior withholding. Preserve prior transactions as reversed audit records. The tested NGN 1,000 deposit with NGN 5 gross prepaid interest and NGN 0.50 original withholding now pays NGN 995.80 at closure, giving NGN 0.30 combined net earned interest. The earlier broken account 72 is retained as historical reproduction evidence, not silently rewritten.
- [x] Accounting: original Bancro withholding reverses against its original, account-owned tax payable journal. Missing/mismatched evidence fails before posting. Negative interest adjustments generate positive, balanced debit/credit entries for cash and accrual accounting. Nine dedicated accounting tests plus full backend regression pass.
- [x] Local scenarios: prepaid transfer (73), prepaid withdrawal (74), same-day prepaid (75), no-withholding (76), standard-withholding (77). Preview equals payout; only final tax remains active; journal transactions balance; unrelated existing account balances/statuses remain unchanged. Eight ledger checks and 27 matrix checks pass. Financial audit records retained.
- [x] Native premature-closure form: shared theme, icon buttons, current-date preview invalidation, required destination/payment selections, persistent errors, duplicate-pending suppression, uncertain-result lock and maker-checker pending notice. Thirteen real-template tests, TypeScript/HTML/SCSS checks and production frontend build pass.
- [x] Server provides the reviewable balance/posted interest/earned interest/clawback/prior tax/final tax/net settlement breakdown. Nine checks pass on fresh synthetic account 78. Desktop image 419 and mobile images 421/422 show NGN 995.80 and the exact adjustment. Mobile document width equals viewport width (390 px). Browser Cancel returned to the still-active account. Image 418 precedes the final breakdown; image 420 was captured during navigation animation and is not final evidence.
- [x] Final backend regression: 1,126 tests, zero failures/errors/skips. No application JAR/WAR built. Internal Gradle module dependencies only.
- [x] FD-01 final checkpoint: user explicitly approved the account 78 closure, NGN 995.80 transfer to synthetic savings 63, and one duplicate attempt. Final payout equals the reviewed preview; customer combined net earned interest is NGN 0.30; duplicate closure returned a validation rejection and preserved all balances, transactions and journals. All 13 fresh-preview/settlement checks pass, bringing this phase to 48 local checks. The earlier automatic-review block was resolved by that explicit approval. FD-01 closed for the tested local scenarios.
- [ ] Excel count is now 18/26 closed, 8 open/partial after FD-01 validation. FD-09 coordinated undo, CO-01 activation gate, CO-02/03 audited relationship remediation, CO-06/ER-01/02 identifiers/evidence and ER-03 joint onboarding remain open. Prior administration/full frontend regression/workflow items remain open separately. Savings-page redesign follows Excel work.

All source changes remain in the isolated workspace. No actual-source copy, commit, merge or push. Latest allowance read: 53% remaining; credit balance unchanged at 785.3042935000. Local runtime runner 71160 loads the tested closure breakdown changes.


## Coordinated fixed-deposit reversal checkpoint — 7 December 2026

- [x] FD-09: complete native account movements and original journals reverse atomically. All five supported movement types validated: top-up, principal payout, upfront interest, interest payout and combined principal/interest payout. Original events/transactions/journals remain as audit evidence.
- [x] Safety: reject individual BFD transaction undo/adjust/reversal, duplicate reversal, incomplete or mismatched native legs, inactive/blocked accounts, insufficient available funds, closed accounting periods and later dependent events/transactions. Permission and account ownership checks remain in force. This does not permit unconditional reversal of every transaction.
- [x] Fifty local synthetic checks pass. Events 19–25 on deposit 71 and savings 70 were reversed through the API; both balances returned to NGN 900 and NGN 100 respectively. All original/reversal journal groups balance. Duplicate/dependency failures preserve financial records; unrelated account balances/statuses unchanged.
- [x] Event history offers Review reversal only for the latest eligible fully posted event. The popup keeps the selected event ID read-only, requires a reason and explains coordinated reversal. Desktop image 423 and mobile image 424 validated; 390 px document equals viewport width. Browser preview/Cancel only; financial execution used the local API.
- [x] Validation: 77 focused backend tests; final full backend 1,145 tests across 193 suites, zero failures/errors/skips. Focused command/history UI tests, application/spec/HTML/SCSS checks and production frontend build pass. No application JAR/WAR built.
- [ ] Excel count: 19/26 closed, 7 open/partial. CO-01 activation prerequisites, CO-02/03 audited relationship remediation, CO-06/ER-01/02 typed identification/evidence and ER-03 joint onboarding remain open. Prior administration/full frontend regression/workflow items remain open separately. Savings-page redesign follows Excel fixes.

Evidence: logs/fd-coordinated-reversal.json, logs/fd-funding-backend-results.json, logs/backend-results.json, logs/fd-recovery-ui-results.json and logs/shared-ui-build-results.json. Source remains isolated; no actual-source copy, commit, merge or push. Included allowance last read: 51% remaining; credit balance unchanged at 785.3042935000.


## Corporate relationship change checkpoint — 7 December 2026

- [x] CO-02 local scope: self-link prevention retained and audited removal is available for invalid corporate self-links. Read-only review found no existing CORPORATE self-links locally. Existing links 1/3/5 are JOINT_HOLDER self-links for owners 13/16/19 and were preserved; joint lifecycle review belongs to ER-03. Synthetic legacy self-link remediation tested in H2 without rewriting pre-existing local data.
- [x] CO-03: permission/office-checked role changes and unlink API with required reason, original role/version checks, permitted-role validation, duplicate-role prevention, account ownership checks and immutable audit entries. Joint account links and parties referenced by joint mandates cannot be changed through this generic workflow. Profile/document evidence remains on the person and is never deleted by unlink.
- [x] UI: Manage link review popup, persistent validation errors, duplicate/pending/uncertain-result protection and bounded change-history pages. Selected relationship context, icons and native controls use the agreed theme. Cancel verified; no browser mutation submitted. Desktop image 426 and mobile 427 supersede preliminary 425. Image 428 shows saved role-change audit. Mobile document/viewport both 390 px; popup content scrolls vertically.
- [x] Validation: 16 backend relationship/KYC tests and 16 real-template/search UI tests pass. Full backend: 1,158 tests across 194 suites, zero failures/errors/skips. App/spec/HTML/SCSS checks and final production frontend build pass. Initial async UI harness timing and style issues corrected, not suppressed.
- [x] Nineteen local checks pass: created pending synthetic corporate customer 1118/person 1119, linked/changed role/rejected stale and invalid changes/read audit/unlinked. Both pending customers removed through the normal API after screenshots. Three audit entries retained. All pre-existing related-party rows unchanged.
- [ ] Excel count: 21/26 closed for validated local scope; five remain: CO-01 activation prerequisites, CO-06/ER-01/ER-02 typed identification/evidence, ER-03 joint onboarding. Prior administration/workflow/full frontend regression remain separate. Savings-page redesign follows Excel fixes. Corporate activation gating is not claimed complete by relationship editing.

Evidence: logs/kyc-changes-local.json, logs/kyc-changes-backend-results.json, logs/kyc-changes-ui-results.json, logs/backend-results.json, logs/shared-ui-build-results.json. All changes stay in the isolated workspace; no actual-source copy/commit/merge/push or application JAR/WAR. Included allowance: 50% remaining; credits unchanged at 785.3042935000.


## Configurable document requirements checkpoint — 7 December 2026

- [x] Added Operations → System → Document types & requirements (`#/system/document-types`). Administrators can add/edit/retire personal/company document and identifier types, set customer/linked-person activation requirements and provide an audit reason. Existing code-value IDs are preserved. Configuration read/write permissions, self-service denial, duplicate-name rejection, fixed categories, revision conflict checks and immutable before/after audit are covered.
- [x] CO-01: server-side activation requires an individual promoter/director, all corporate customer-level linked people Active, and all configured customer/linked-person evidence. The user chose configurable document requirements instead of a hardcoded mandatory set. Both normal activation and create-as-active are checked; rejected creation rolls back. The document page lists missing prerequisites. No retroactive deactivation of existing customers.
- [x] ER-02: regular customer uploads require an active, legal-form-compatible document type. Type ID/name persist and read back; native upload/edit popup, type/name filtering, download, legacy metadata classification without file replacement, persistent errors, duplicate/uncertain-save handling and permission-aware actions are implemented. Cross-customer metadata updates are rejected. Existing untyped documents are preserved and do not satisfy typed requirements.
- [x] Existing signature-image upload/replacement remains supported as the named unclassified system artifact `clientSignature`; it cannot satisfy configured typed KYC requirements. Linked-party evidence now routes to that person's typed document page, replacing the obsolete hardcoded evidence uploader.
- [x] 42 local synthetic checks pass. Owned customers 1120/1121 activated only after prerequisites were met. Wrong types, stale revisions, cross-customer edits, unauthenticated access and create-as-active bypass rejected. Metadata-only edit preserves filename; signature create/replace works. Three temporary requirement types were retired and requirements removed after validation; evidence and audit retained. All pre-existing savings account balances/statuses unchanged.
- [x] 31 focused real-template/search UI tests, application/spec lint, HTML/style checks and final production frontend build pass. Full backend: 1,179 tests across 196 suites, zero failures/errors/skips. Initial generated-client method-name collision was corrected with unique endpoint method names. An application-context ClassGraph scan exhausted the default test heap; the full suite passed with a local-only 2 GB test heap. No test exclusions or application JAR/WAR.
- [x] In-app browser: System card navigation, actual typed evidence/readback, real file download, upload/configuration popup previews and Cancel checked. Final administration image 434 and mobile 435 supersede 429/433. Customer evidence image 430, upload 431 and mobile 432 captured. Both mobile document widths equal 390 px viewport; long configuration form scrolls with actions reachable. Previewed Proof of address was not saved as a real policy.
- [ ] Excel count: **23/26 closed for tested local scope**. CO-06 and ER-01 remain open for the complete identifier retyping/migration UI and acceptance matrix; their legal-form backend policy is implemented but not claimed fully closed. ER-03 joint onboarding/mandate lifecycle remains open. Previous administration/workflow/full frontend regression and queued savings redesign remain separate. No application-wide completion claim.

### Administrator usage

1. Open Operations → System → Document types & requirements; use Add document type.
2. Choose Customer Documents for individual files, Entity Documents for company files; Identifier categories define identity-number types instead of files.
3. Select Required before customer activation for that customer category. For a personal type, select Required for each linked person before corporate activation when it applies to directors/promoters/signatories and other linked people.
4. Provide a change reason and save. READ_CONFIGURATION allows viewing; UPDATE_CONFIGURATION allows changes.
5. Upload/classify evidence in the customer's KYC & documents → Documents section. Existing untyped evidence can be edited to select its type without replacing the file. A valid file/type record is the prerequisite; expiry/review/renewal policies are not added by this change.
6. Review the activation checklist. A company needs its required evidence and an individual promoter/director; all corporate customer-level linked people must be Active with configured evidence present.
7. Retire obsolete types instead of deleting them. Remove mandatory flags before retirement; existing evidence remains readable. Initial migration adds category structures but invents no mandatory business policy. Synthetic test requirements have been removed after validation.

Evidence: logs/document-types-local.json, logs/document-types-ui-results.json, logs/backend-kyc-final-results.json, logs/shared-ui-build-results.json and images 430–435. Current local runner 65544. Verified write access to all three requested paths using removable probes. Source remains isolated; no actual-source copy, commit, merge or push. Latest included allowance 49% remaining; credits unchanged at 785.3042935000.


## Identifier lifecycle closeout — 7 December 2026

- [x] CO-06 / ER-01 closed for the workbook acceptance criteria: entity customers use active Entity Identifier types; individuals use Customer Identifier types. Server rejects incompatible/retired types. Native Add/Edit identifier popup supports explicit legacy reclassification, preserves number and evidence, and uses valid Active/Inactive status values.
- [x] Replaced the legacy identities grid with the shared table style, type/number/description search, ten-row paging, status badges, consistent icon actions and evidence upload popup. Failed saves retain fields; duplicate and uncertain submits are blocked. Read-only permissions hide modification controls.
- [x] Corrected identifier evidence refresh: resolver and post-save refresh await actual evidence requests. Unavailable evidence is labelled rather than silently shown as absent. Downloads use named files and release object URLs.
- [x] 28 local synthetic checks passed, including legal-form separation, duplicate rejection, status-only/description-only updates, cross-customer update/delete rejection, retired-type rejection, retyping from a retired type and evidence retention. Synthetic identifier on customer 1120 is now Inactive; both temporary identifier types retired. Original evidence/audit retained; no financial balances or statuses changed.
- [x] 10 real-template frontend tests, application/spec TypeScript lint, HTML and styles pass. Final production frontend build passes. Backend unchanged in this batch; latest full backend result remains 1,179 passing tests. No application JAR/WAR built.
- [x] In-app browser confirmed actual identifier/evidence readback, Edit popup and Cancel. Desktop images 436–437 and mobile 438 captured; 390 px viewport has 390 px document width. Images show the synthetic fixture before retirement.
- [x] Verified write access to all three requested directories with removable probes. Both actual repositories exactly match their accepted source baselines; existing untracked frontend prepare-product-layout.mjs and validation/ are preserved.
- [ ] Excel: **25/26 closed for tested local scope**. ER-03 remains open: integrated joint onboarding, configurable mandate choices, signatory provisioning and approved/audited mandate changes. Existing two-holder protection remains in force; this batch does not implement or claim the wider lifecycle.
- [ ] Separate remaining work: queued savings-page redesign; remaining administration/workflow acceptance; full frontend regression failures (last full run 2291 passed / 209 failed out of 2500, not rerun or waived by these focused tests). Surveys remain parked. These are not prerequisites claimed completed by the identifier tests.
- [ ] Publication: review-only source candidate prepared separately. No actual-source copy, staging, commit, merge or push in this batch. Full release must distinguish validated changes from held/unvalidated work.

Evidence: logs/identifiers-local.json, logs/identifiers-ui-results.json, logs/shared-ui-build-results.json and images 436–438. Included allowance 48% remaining; credits unchanged at 785.3042935000.


## Savings and cashier workflow checkpoint — 8 December 2026

- [x] Queued savings-page redesign: full-width account header, accurate current/available balances, status and blocked indicators, shared section headings, responsive details, native icon tabs, compact transaction actions and ten-row default paging. Replaced the dollar illustration. Fixed shared folder icon mapping. Ten real-template tests and production build pass; desktop 439/440 and corrected 390 px image 441 verified (document width equals viewport). This is the requested overview/transactions scope, not all savings-linked action forms.
- [x] Joint holder eligibility: existing two-holder mandate now rejects company profiles, inactive/closed people and missing configured KYC at protected checks, including release after an earlier approval. Eighteen focused tests pass. No mandate weakening, survivor/death lifecycle, additional holder flow or signatory provisioning is claimed complete.
- [x] OPEN-01/04/10 cashier allocation and settlement UI: shared native form, resolved cashier context, business-date default, offered-currency/positive amount/note validation, explicit review, permission recheck, duplicate-submit blocking, retained failed drafts, queued-approval distinction and uncertain-outcome lock. Removed unused legacy Material templates. Twenty-two focused tests pass. Browser review/Edit/Cancel and desktop/mobile previews verified without submitting financial operations (442–445).
- [x] Cashier profile now links transaction history and permission-filtered Allocate/Settle actions. Cashier history uses shared native table styling, backend paging, configured currency selection, explicit loading/error/empty states, cancelled stale requests and verified cashier/teller response identities. Shared refresh icon mapping fixed. Ninety combined cashier tests pass, including links and permissions.
- [x] Backend paging defect reproduced and fixed: limit=1 returned total 1 on the first page and 2 on the next for the same two records. An independent count over the filtered union now supplies a stable full total; ordering includes transaction identity. Eleven read-only MySQL/API checks pass: all pages/concatenated records/full totals/trailing empty page/currency separation. Initial sort-alias error was detected by the real API test and corrected before validation. No ledger data changed.
- [x] In-app browser verified cashier profile links, actual NGN history, USD empty state, restored NGN results and 390 px document width. Images 446–447 are final history evidence. Current local runner PID 72084; API 18089, frontend 14200.
- [x] Final production frontend build, application/spec lint, all-HTML checks and affected SCSS pass. Full backend: 1,184 tests across 197 suites, zero failures/errors/skips. No executable application JAR/WAR built.
- [ ] Full frontend regression: **2,396 pass / 202 fail of 2,598**. Earlier in this phase: 2,365 pass / 205 fail of 2,570. Three legacy cashier fixture failures were replaced by real workflow tests. Remaining failures are neither excluded nor waived; refreshed inventory is logs/frontend-regression-failures.json.
- [ ] Excel remains **25/26 closed for tested local scope**. ER-03 joint onboarding/name/2+ holders/primary holder/selectable mandate/provisioning/audited changes and lifecycle remain open. The optional deceased/closed-holder policy question is unanswered; this phase adds active-holder eligibility only.
- [ ] OPEN-01/04/10 still includes teller parent CRUD, cross-teller identity enforcement, SMS campaigns, remaining import/admin forms and real financial/independent approval acceptance. Cash allocation/settlement posting was not executed in this UI phase. Workflow Jobs/COB execution remains blocked by local batch-manager-disabled HTTP 405; no mode or processing-date settings were changed. Other previously recorded non-deployment acceptance remains open; surveys stay parked and accepted reports are not reopened.
- [x] Write access to all three requested folders reverified; both actual repositories still match accepted source baselines and existing untracked frontend work is preserved. Latest comparison is candidate-latest-workspace-review.json.
- [ ] Previous release-review-20261207 candidate marked superseded because subsequent changes invalidate its hashes/patches. No actual-source copy, staging, commit, merge or push. The new comparison is review material, not a claim that all release gates passed.

Evidence: logs/savings-workspace-final-results.json, logs/cash-operations-ui-results.json, logs/cashier-history-ui-results.json, logs/cashier-history-local.json, logs/cashier-history-backend-results.json, logs/backend-kyc-final-results.json, logs/cashier-final-results.json, logs/latest-source-preservation.json and images 439–447. Latest included allowance: 46% remaining; credit balance unchanged at 785.3042935000.


## Teller administration and cashier scope checkpoint — 8 December 2026

- [x] Cross-teller cashier identity defect reproduced locally: `/tellers/1/cashiers/10` returned cashier 10 even though its teller is 11. Detail, template, transactions and summary now validate the parent relationship; update/delete/allocate/settle check before queuing. Write execution rechecks relationship and office access, including delayed commands. Missing cashier now returns a resource-not-found error rather than a null dereference. Seventeen focused backend tests and eight read-only live API checks pass. No financial posting was executed for these checks.
- [x] Teller directory and profile upgraded to shared native card/table styling, icon actions, name/office/ID search, status filter, sort, ten-row paging, explicit empty/error states and cashier navigation. Removed duplicate profile/directory route headings. Directory paging covers the existing complete resolved teller collection; it is not claimed as server paging.
- [x] Existing native teller create/edit forms hardened: permission recheck at submission, offered office/status validation, trimmed names, pending/duplicate blocking, confirmed response identity, approval-pending distinction, uncertain-outcome lock and subscription cleanup. Edit no longer mutates the resolved status object. Teller deletion handles dismissed confirmation, permission changes, identity mismatch, duplicate submission, rejection and uncertain/approval outcomes.
- [x] Eleven local teller lifecycle checks passed: created temporary teller 13, read it back, edited name/description/status, rejected empty-name update without changing the record, deleted the owned test teller and verified 404. All pre-existing teller records match the baseline. No cash assignment or ledger transaction was created.
- [x] Teller/cashier real-template suite: 119 passing tests. App/spec lint, all-HTML and affected SCSS pass. Final production frontend build and shell heading tests pass. Full backend: 1,201 tests across 198 suites, zero failures/errors/skips. No application JAR/WAR built.
- [x] In-app browser verified directory search, empty status filter, Reset, profile/edit navigation, fixed edit office, native create inputs, enabled valid submit and Cancel without browser submission. Desktop images 448/449/452 and mobile 450/451/453 captured. Mobile document width equals 390 px viewport; the table scrolls within its container. Local stack runner PID 64444; API 18089 and UI 14200.
- [ ] Full frontend regression now **2,414 pass / 201 fail out of 2,615**. One earlier teller fixture failure resolved; remaining failures are neither suppressed nor excluded. Inventory refreshed in logs/frontend-regression-failures.json. The subsequent heading-only change passed its focused suite and production build; full suite was not redundantly rerun.
- [ ] Excel remains **25/26 closed for tested local scope**. ER-03 integrated joint onboarding, selectable mandates, provisioning, audited mandate changes and survivor/death lifecycle remain open. Existing holder eligibility is implemented; broader lifecycle is not claimed complete.
- [ ] Remaining non-deployment work includes SMS campaigns/remaining imports and administration acceptance, independent maker-checker workflow checks, accounting execution acceptance, email/worker/provider recovery, and the full frontend regression backlog. Local Workflow Jobs/COB execution still has the previously recorded batch-manager-disabled HTTP 405 blocker. Surveys remain parked; accepted reports are not reopened.
- [ ] All implementation remains in the isolated workspace. No source copy, commit, merge or push in this phase. The old release candidate remains superseded; latest comparison must be reviewed before application.

Evidence: logs/cashier-scope-backend-results.json, logs/cashier-scope-local.json, logs/teller-parent-local.json, logs/teller-parent-ui-results.json, logs/backend-kyc-final-results.json, logs/cashier-final-results.json, logs/teller-final-heading-results.json, logs/frontend-regression-failures.json and images 448–453. Included allowance last read: 44% remaining; credit balance unchanged at 785.3042935000. No reset or credit purchase used.


## Completed checkpoint merged — 8 December 2026

- [x] Reviewed completed changes and merged backend PR #9 into bancro (8239d91bd) and frontend PR #8 into development (291cb448). Preserved existing untracked files. Excluded generated Python caches and the temporary layout script.
- [x] Local target branches match the remote merge commits. Validation remains 1,201 passing backend tests and passing frontend production build; 201 frontend regression failures remain open. No application JAR/WAR built locally.
- [ ] Continuing the agreed outstanding fixes in the isolated workspace, with a hard cutoff of 10:06 Lagos on 8 December. This merge does not close ER-03 or remaining workflow acceptance.

- [ ] SMS campaign work deferred at user request (8 December, 07:30 Lagos). Unfinished changes parked outside repositories in deferred-sms-20261208; application SMS files restored to the merged checkpoint. Provider unavailable; incomplete test/style checks are not counted as passed.


## Product regression checkpoint — 8 December 2026

- [x] Repaired 60 legacy product test fixtures using real product module templates and API-shaped local fixture data. Retained the original initialization assertions, enabled strict template errors, and added required-name validation checks for five product families. No application behavior changed or tests suppressed.
- [x] Product suite: 205 passing tests. Application/spec TypeScript checks and all HTML checks pass.
- [x] Full frontend suite rerun: 2,479 passing / 141 failing of 2,620. This closes 60 of the previous 201 failures; remaining failures are open, not waived.
- [x] In-app browser verified the loan-product creation layout, numbered icon tabs and full-width fields. Screenshot: 454-product-regression-verified.jpg. No product was submitted.
- [ ] Independent administration approval acceptance remains in progress. SMS is deferred at the user's request. ER-03 and other previously recorded workflows are not closed by this test-only phase.
- [ ] These subsequent test changes remain isolated and have not been pushed. The completed checkpoint was already merged in backend PR #9 and frontend PR #8.

Evidence: logs/product-regressions-results.json, logs/product-regression-final-results.json, logs/frontend-regression-failures.json and screenshot 454.


## Independent administration approval checkpoint — 8 December 2026

- [x] Reproduced a real MySQL schema maker-checker defect: CREATE DATATABLE executed DDL before approval, and rollback left an orphan table; approval failed with datatable.already.exists. Command processing now queues CREATE/UPDATE/DELETE DATATABLE before executing the schema handler. Validation and DDL occur at checker execution; normal transactional command validation is unchanged.
- [x] Nine new backend regression cases cover deferred create/edit/delete, approved execution, ordinary command validation, approval-disabled mode and the existing checker-super-user policy. Full backend suite: 1,210 passed. No application JAR/WAR built.
- [x] Thirty-six live checks passed with temporary maker/checker users completing normal authenticator enrollment. Verified configuration queue/apply/reject/repeated approval; independent role edit; account-number rule queue and unauthorized checker rejection; schema create/edit/delete queue, physical state before approval, rejection preservation and approved execution.
- [x] Restored all original maker-checker flags, account-number rules and table registry; removed owned synthetic users/roles/configuration/table. Financial journal count unchanged. Runtime PID 10160, API 18089, frontend 14200.
- [x] In-app browser reviewed the shared data-table directory/create form, empty-field disabled Review state and icon controls. Evidence image 455-schema-administration-review.jpg.
- [ ] Approval-detail UI still needs the shared layout and cancel/duplicate/error handling. Broader outstanding administration, workflow and regression scope remains open; this is not a claim that all nine workstreams are complete. SMS remains deferred.
- [ ] Post-merge changes remain isolated, including this backend fix and product test repairs. They have not been copied or pushed to the actual repositories.

Evidence: logs/admin-approval-local-results.json (36 passed), logs/backend-kyc-final-results.json, logs/backend-kyc-final-tests.log and image 455. Included allowance last read 42% remaining; paid credit balance unchanged.


## Administration approvals and inbox checkpoint — 8 December 2026

- [x] Approval detail uses the shared native layout, readable changes, recursive credential masking, permission-aware icon actions and explicit confirmation. Cancel, duplicate submissions, invalid payloads, changed permissions and uncertain outcomes are covered. Decisions verify the returned audit identity/status before reporting success.
- [x] Approval inbox uses shared native filters/table, ten-row client paging, visible empty/error/refresh states, selectable eligible rows and sequential bulk decisions. Processing stops on the first unconfirmed outcome; completed rows are removed and remaining requests require refresh before retry. Search template endpoint and end-date parameter corrected. Scoped checker roles can see the inbox tab.
- [x] Live filtering reproduced a backend defect: modern commands populate made_on_date_utc, but maker-checker filters used made_on_date. The query now uses the existing coalesced audit timestamp and shared validated date bounds. Three backend regressions include legacy/UTC data, last-day fractional seconds, one-sided bounds and invalid dates. Eleven read-only API checks pass.
- [x] Forty-two approval detail/inbox/service/parent tests pass. Application/spec TypeScript, all HTML, affected styles and final production frontend build pass. Full backend: 1,213 passed, zero failures/errors/skips; no application JAR/WAR built.
- [x] In-app browser verified the populated inbox, same-day filter, review confirmation and Cancel. Corrected the filter fields after visual review. Desktop evidence 460/461; mobile 462 has document width equal to the 390 px viewport. Detail evidence 456–458. Image 459 is superseded by 460.
- [x] Temporary preview requests were rejected and owned preview configurations/users/roles removed. Original maker-checker flags were restored; no financial transaction was made in this approval UI phase.
- [ ] Full frontend regression: **2,518 pass / 140 fail of 2,658**. This is 61 fewer failures than the merged checkpoint's 201. Failures remain visible and are not excluded. The product tests and approval changes do not close unrelated workflow acceptance or ER-03.
- [ ] SMS remains deferred. All changes since backend PR #9 and frontend PR #8 remain isolated and unpushed. Local runtime PID 60272. Included allowance last read: 41% remaining; paid balance unchanged at 785.3042935000.

Evidence: logs/approval-ui-results.json, logs/approval-inbox-ui-results.json, logs/approval-date-local-results.json, logs/backend-kyc-final-results.json, logs/shared-ui-build-results.json, logs/product-regression-final-results.json, logs/frontend-regression-failures.json and images 456–458/460–462.


## Teller cash approval and validation checkpoint — 8 December 2026

- [x] Reproduced and fixed missing cashier ID after creation: flush the saved cashier before returning its sub-resource ID. Local API readback and two backend cases validate full/part-day assignments.
- [x] Reproduced accepted zero cash allocation. Cash validation now throws collected errors, requires positive amounts, a date and an uppercase three-letter currency, and enforces the existing note limit. Settlement validates the payload before checking cash availability. Five backend cases and seven invalid-payload API checks pass without added cash/journal rows.
- [x] Thirty local financial/permission/cleanup checks pass: independent approval of NGN 40 allocation and NGN 40 return; maker self-approval, read-only users, duplicate decisions, insufficient currency cash, excessive settlement and rejected pending allocation. Final synthetic teller 18/cashier 18 has zero cash balance and balanced GL accounts. Original customer accounts, tellers and business dates are unchanged. Test users/roles removed and original maker-checker flags restored; financial audit evidence is retained.
- [x] Cash allocation UI now checks ALLOCATECASHTOCASHIER_TELLER rather than the cashier-assignment permission. All 121 teller/cashier tests pass, including assignment-only denial. Full backend: 1,220 passed, no failures/errors/skips. Production frontend build and app/spec/HTML checks pass. No executable application JAR/WAR built.
- [x] In-app browser verified approved allocation/return history and zero balance. Image 463-teller-approved-cash-return.jpg is the phase evidence. Earlier zero-value reproduction and balanced cleanup records remain as inactive audit fixtures; no financial records were deleted.
- [x] Shared date formatting now handles empty input and missing date preferences. Error-dialog and server-selector fixtures use actual module templates and explicit inputs; validation covers escaping, saved selection and no unintended server change.
- [ ] Teller close/reopen, variance and remaining office/role/failure combinations remain open. ER-03 is still the remaining Excel item; 25/26 are closed for tested local scope. No claim of all-workstream completion.
- [ ] Post-merge changes remain isolated and unpushed. SMS and surveys are deferred; accepted reports are not reopened. Last included allowance: 39%; paid credit balance remains 785.3042935000 with no reset used.

Evidence: logs/teller-financial-results.json (30), logs/cash-invalid-payload-results.json (7), logs/teller-parent-ui-results.json, logs/backend-kyc-final-results.json, logs/shared-ui-build-results.json and image 463.


## Final regression and preservation checkpoint — 8 December 2026

- [x] Repaired four component fixtures using real SharedModule templates and explicit inputs: transaction payment details, dynamic form fields, signature deletion and guarantor details. Added rendering/escaping, required-field binding, exact signature-ID confirmation, missing-signature upload and Cancel/status checks. No template overrides, skipped tests or relaxed unknown-element checks.
- [x] Application/spec TypeScript and all HTML checks pass. All eleven tests across the four repaired fixtures pass within the full suite. Changed-spec diff whitespace check passes. Last production build passed; subsequent changes are spec-only.
- [ ] Latest full frontend: **2,539 passed / 132 failed out of 2,671**. This is 69 fewer failures than the merged checkpoint. The full-suite gate remains failed; failed tests remain in the inventory.
- [x] Write probes passed for E:/ChatGPT/Codex and both actual E:/Source repositories. All accepted actual-source hashes match; existing uncommitted/untracked work is preserved. No new source copy, commit, merge or push.
- [ ] The nine existing non-deployment workstreams remain partly open. ER-03 still supports only the existing two-holder/both-signatories implementation; integrated onboarding, selectable mandates, provisioning and audited lifecycle remain unfinished. SMS/surveys and deployment work remain deferred. This checkpoint does not mark unfinished work complete because of the three-hour time limit.

Evidence: logs/product-regression-final-results.json, logs/frontend-regression-failures.json, logs/latest-source-preservation.json. The final implementation screenshot for the cash phase is 463-teller-approved-cash-return.jpg. Paid credit balance remains unchanged at last read; 39% included allowance remains.
