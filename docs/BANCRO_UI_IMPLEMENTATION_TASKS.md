# Bancro UI implementation tasks

Current publication checkpoint (5 December 2026): use [BANCRO_OPEN_ISSUES.md](BANCRO_OPEN_ISSUES.md) for the single consolidated open list and current validation status. The chronological checkpoints below are historical evidence; their repeated unchecked items are not additional tasks. The current self-service batch passes its production build and 27 focused tests; browser review/cancel and real access provisioning remain explicitly open. The user has requested publication of the current work and continued follow-up.

## Current checklist — 5 December 2026, product save and detail review

- [x] Validate standard create/read/edit/save for all five product families in the local browser: loan 8, savings 39, shares 4, fixed deposit 40 and recurring deposit 41. These are standalone synthetic UI Review products; no customer account was opened or financial transaction posted.
- [x] Fix share market-price date loading and repeated serialization; fixed/recurring chart description and date retention; chart/charge-only edit detection; popup cancellation; invalid/double-submit guards and recoverable save errors. Tests exercise the actual ten create/edit submission methods.
- [x] Validate advanced loan allocation creation, required transaction selection and persistence of Default plus Repayment rules. Fix missing initial allocation payloads and saved-detail label errors when template options are absent. The saved rule order now displays in a contained, expandable table.
- [x] Give all five product previews shared headings, spacing and footer controls; keep fixed-deposit actions after the Bancro options. Use full-width edit layouts and numbered icon tabs, including nested allocation sections. Refresh the four remaining product detail pages and their navigation to match the shared style; correct fixed/recurring edit permission bindings.
- [x] Validate Cancel from all five edit previews: each returned to its own product detail and retained the saved description. Explicit destinations replace the incorrect relative Cancel route. Saved shares retain market price 13 dated 5 December 2026; deposit charts retain their descriptions and display open-ended ranges correctly.
- [x] Validate all five product detail pages at 390 px: document width remained 390. Expanded loan allocation stayed within the card; savings preview and recurring desktop editor also passed selected responsive checks. The normal viewport was restored. Screenshots 160–178 document this batch; use 178 for the final desktop detail layout.
- [x] Final production frontend build, app/spec TypeScript checks, all 667 HTML templates, changed-style checks and 33 focused tests passed. Final HTML-only polish was followed by another successful build/HTML/style check. Evidence: `../../logs/product-final-results.json`, `../../logs/product-browser-review.json`. No backend change or application JAR/WAR in this batch.
- [x] Revalidate write access to all three requested folders and preserve all 6,063 backend / 3,488 frontend accepted-baseline hashes with zero mismatches. Source review currently lists 52 backend and 870 frontend candidate files; nothing in this batch has been applied to the actual repositories or pushed.
- [ ] Complete additional optional product combinations, every editor's mobile interactions and direct restricted-role API rejection acceptance. Automatic approval review blocked the empty POST/PUT permission probes because they could modify data; permission rendering tests passed, but those probes were not executed. Evidence: `../../logs/product-permission-probe-blocker.json`.
- [ ] Complete advanced Accounting, System/jobs/services and Self service. Inspection found the Self service user resolver hard-coded to user 1; its directory/detail fixes are next. Branding configuration, task management and user create/edit placeholders require implementation; no functional completion is claimed.
- [ ] Finish teller vault allocation/return, close/reopen/variance, external failure/recall, customer/loan popup/export and Payments/Reconciliation acceptance.
- [ ] Resolve the broad legacy frontend test/style/dependency findings, remaining CI and certified-provider/deployment acceptance. Focused passing tests do not close those gates.
- [ ] Review/apply the complete staged changes to the actual source repositories with preservation guards, repeat release checks, then push. Current changes remain staged and unpushed.

Usage last checked: Pro 11% included allowance remaining; paid-credit balance unchanged. Stop at 2%; do not use paid credits or consume resets.

## Current checklist - 5 December 2026, Operations popups and configuration forms

- [x] Replace the remaining 14 native Operations prompt/confirm calls with shared styled dialogs. The 25 focused tests cover cancellation, required reasons, webhook settings, duplicate submission and recovery after a server error. Local browser cancellation preserved the alert and pending NIP certification state. Evidence: `../../logs/operations-popups-tests.log`, screenshot `../../screenshots/150-operations-review-popup.jpg`.
- [x] Validate the Operations popup batch with a production frontend build, app/spec TypeScript, all HTML templates, changed styles and 38 related report/Operations regression tests. Evidence: `../../logs/product-report-operations-results.json`. These checks precede the configuration changes below.
- [x] Validate the shared focus-ring correction in the browser and final production build: focused tax inputs and Operations popup textareas have no inner blue shadow; the shared purple focus border remains.
- [x] Apply the approved workspace, table and form presentation to 18 tax/delinquency pages: two workspaces, four directories and twelve create/edit/detail pages. Remove duplicate headings, use shared native action buttons and outline icons, and contain wide tables. Selected tax/bucket desktop and 390 x 844 checks passed with document width 390; viewport restored. Screenshots 152-156.
- [x] Validate tax account reset on type changes, optional GL mappings, retained tax-group dates after failed saves, required range selection, range ordering and duplicate range prevention. Thirty-six focused tests passed including shared popup and shell checks. Final app/spec TypeScript, all 667 HTML templates and changed-style checks passed. Evidence: `../../logs/configuration-final-results.json`.
- [x] Validate local synthetic tax component/group and delinquency range/bucket create/read/edit/save flows. Tax component and bucket Cancel, directory filtering/pagination and required popup fields were checked. Tax component 11, tax group 11, range 1 and bucket 1 are standalone UI Review fixtures. Final production build passed after the table-wrapper correction; final manifest supersedes the earlier failed build entry. Evidence: `../../logs/configuration-browser-review.json`, `../../logs/configuration-final-results.json`. Delete/provider acceptance remains separate.
- [ ] Complete full create/edit/validation/permission acceptance of all five product families and their dynamic tabs.
- [ ] Complete the linked advanced Accounting and System pages, jobs/services and Self service implementations; remaining placeholder features stay open.
- [ ] Finish teller vault allocation/return, close-day/variance/reopen and external failure/recall walkthroughs, plus final customer/loan/report regression.
- [ ] Resolve the broad legacy frontend test/style/dependency findings and backend CI/deployment acceptance. Focused tests do not close those gates.
- [ ] Complete independent activation concurrency/permission review and certified-provider acceptance. Bank/NIBSS/NPS production profiles, credentials and certification evidence remain external prerequisites.
- [ ] Review and apply the staged batch to the actual repositories only after the outstanding release checks; no push or application JAR/WAR.


## Current validated checkpoint - 5 December 2026, tabs, reports and service switches

- [x] Re-read the required progress file. Reversible write probes passed for all three requested folders. All 6,063 backend and 3,488 frontend accepted-baseline source hashes still match; actual repository changes are preserved. Work remains staged locally, unapplied and unpushed.
- [x] Add numbered outline-icon labels to the ten product create/edit tab templates. Source inventory now finds 246 tab instances and no missing icon markup. Loan/savings entry, required-field blocking, tab navigation and draft retention were checked in the in-app browser. This is not end-to-end acceptance of every product or every tab.
- [x] Replace green tooltip treatment and floating/underlined field appearance with the shared form style. Filled integration fields visibly retain full-size labels above their boxes. Product and Operations screenshots 141-145 and 148-149 record selected desktop checks; full-form/mobile coverage remains open.
- [x] Group Operations into eight icon tabs with keyboard navigation and retained form drafts. Rework its shared cards, titles and form spacing. Live service controls now explain Safe-off, Simulator and independent activation.
- [x] Audit all 88 enabled SQL-backed reports and 302 linked parameters: no unused/missing SQL parameter bindings remain. Remove the unused Portfolio at Risk fund control; relabel Active Loan Clients cycle controls as optional days-since-disbursement limits, with unbounded defaults and range validation. Decimal precision is an optional display setting.
- [x] Apply additive report migrations 0186/0187 in the owned local stack. Validate the stored query, defaults, office scope and rollback preservation. All 48 migrated reports pass the fresh native API/paging/full CSV/PDF regression. Active Loan Clients displays 19 records with the shared paged table; actual browser CSV/PDF downloads passed. Evidence: `../../logs/report-api-latest.json`, `../../logs/report-filter-api-checks.json`, `../../logs/report-browser-downloads.json`.
- [x] Enforce independent approval of the current profile revision for NIP/NPS/POS live providers. Safe-off blocks external health calls as well as transactions. Saving a profile supersedes prior requests/approvals; approval rechecks readiness, identities and revision under database locks. Migration 0188 applied locally. Seventeen new tests and nine real MySQL query checks passed; transaction fixtures rolled back without enabling a provider.
- [x] Locally switch NIP, NPS and POS to Safe-off, confirm disabled status/health, and restore each original Simulator configuration. No live provider calls or financial instructions were sent. Evidence: `../../logs/service-mode-acceptance.json`, `../../logs/live-approval-sql-checks.json`.
- [x] Replace activation request/review native prompts with styled form dialogs. Cancel sends no request, the reviewed rail is retained, and rejection requires a reason. Three focused regressions passed. Remaining native prompts elsewhere in Operations remain open.
- [x] Final frontend production build, app/spec lint, all 667 HTML templates, changed styles and 21 focused tests passed. Full provider regression passed 921 tests. No application JAR/WAR. Evidence: `../../logs/product-report-operations-results.json` (build), `../../logs/product-report-operations-recheck-results.json` (final checks), `../../logs/backend-service-switch-full-tests.log`.
- [x] Create and visually inspect both pages of the service-control guide: `../../output/pdf/Bancro_Service_Controls_Guide.pdf`; editable backend document `../../BancroCore.Api/docs/BANCRO_SERVICE_CONTROLS_GUIDE.md`. Actual local screenshots 147-149 show report exports and NIBSS/POS controls. User explicitly authorised sharing synthetic local records only.
- [ ] Complete every remaining product create/edit/save/error/permission flow, dynamic tabs and mobile forms. Source icon coverage and shared CSS do not establish whole-application compliance.
- [ ] Complete linked tax/delinquency, advanced accounting, system/jobs/services and Self service pages. Task Management and persisted App configuration profile settings now have validated checkpoints. Customer-app branding/publishing, legacy two-factor configuration, native Operations prompts and remaining error/loading states remain open.
- [ ] Complete customer/account/loan popup and export regressions; teller vault allocation/return, close/reopen/variance and external-failure flows; final Payments/Reconciliation maker-checker and provider acceptance.
- [ ] Complete concurrent end-to-end live activation tests, separately named maker/checker permission review and certified-provider/deployment acceptance. Current live readiness remains blocked by missing approved deployment/provider configuration and certification evidence; no live enablement was attempted.
- [ ] Resolve broad legacy frontend test/style/dependency findings and remaining backend CI/deployed acceptance. Latest broad frontend baseline still includes 367 failures out of 833; style and dependency findings remain tracked below. This batch's focused passing checks do not close those gates.
- [ ] Review the complete candidate diff, apply only reviewed files with backup/hash guards to the actual E: repositories, repeat local release checks there, then push and validate deployment. Latest batch remains unapplied/unpushed.

Usage constraint: stop at 2% included allowance remaining; do not use paid credits or consume resets. Last observed this checkpoint: Pro 16% remaining, credit balance unchanged, two unused resets. This is a point-in-time observation, not a background monitoring guarantee.

## Current validated checkpoint — 5 December 2026, Products and administration

- [x] Re-read the reports progress handover. All three requested folders passed reversible write probes; 6,063 backend and 3,488 frontend accepted-baseline source hashes still match. Existing uncommitted source changes are preserved. This batch remains staged locally and has not been pushed.
- [x] Replace clipped three-column Material menu tiles in Products, Organization, System and Accounting with responsive cards, full descriptions, consistent outline icons, shared headings and keyboard-accessible links. Actual local screens were opened in the in-app browser.
- [x] Apply the shared table/card treatment to the loan, savings, fixed deposit, recurring deposit and share product lists; Charges, Collateral types, Product mix and Floating rates; Users, Roles, Offices, Employees, Codes, Data tables and Report definitions. Existing data sources, sorting, pagination, permissions, routes and wizard references remain connected. Each directory loaded in the local browser. Custom fixed deposits still suppress the Create control.
- [x] Verify loan-product search, no-match feedback and record navigation. Savings pagination moved to 11–20 of 23; filtering returned to page one and the one matching record. Office list/hierarchy switching remained functional.
- [x] Correct the Product mix empty state: the API's options-only template no longer becomes a blank clickable saved record. Two focused regression cases passed; the actual browser shows zero records with an empty-state message.
- [x] Replace five green product setup banners with the shared compact heading and remove old connecting lines between form tabs. All five create forms opened locally; required loan-product names still block advancing. Product detail card titles now use the shared purple-dot style. This validates the presentation and entry behavior, not a fresh end-to-end save of every product type.
- [x] Rework Settings around supported browser preferences and the approved appearance. Date/decimal previews update, preferences survive reload, original settings were restored, and storage errors/lifecycle cleanup are tested. Legacy disconnected image/contact/font controls are no longer offered as working settings.
- [x] Check Products, Settings and Users at 390 × 844. Page width stayed at 390; cards fit and the Users table remained inside its own scroll container. Restore the normal browser viewport after checking.
- [x] Local frontend production build, app/spec TypeScript checks, all 667 HTML templates, changed-style checks and 21 focused tests passed. Evidence: `../../logs/admin-theme-final-results.json`, `../../logs/admin-ui-browser-review.json`. No application JAR/WAR was built.
- [x] Save 31 actual screenshots and a browsable local gallery at `../../screenshots/admin-ui-review.html`. Capture manifest: `../../logs/admin-ui-screenshot-manifest.json`. Individual screenshots document this review batch; the gallery is not a full-application acceptance claim.
- [ ] Continue the remaining linked administrative pages and complete create/edit/save/cancel/error/permission walkthroughs: tax configuration, delinquency configuration, advanced accounting, system configuration/jobs/services, Operations and Self service. The unavailable System two-factor configuration and legacy branding/contact customization still lack complete implementations.
- [ ] Complete the previously open teller, report/customer/loan, broad regression/dependency and source-application/release gates below. Do not mark all pages compliant from these selected checks.


## Current validated checkpoint — 5 December 2026, teller permissions and controls

This section supersedes earlier in-progress notes below. Historical test counts describe their original checkpoints; the entire application is not yet signed off.

- [x] Sidebar filters every protected destination using the signed-in user's permissions, including customer, report, catalogue, administrative and self-service links. Empty groups disappear. Actual teller login shows Overview, Home and Teller workstation, plus Help/Settings; screenshot `../../screenshots/97-teller-permitted-sidebar.jpg`. Administrator, read-all and granular catalogue visibility are covered by regression tests.
- [x] Final frontend production build, app/spec TypeScript and all HTML checks passed. All 157 shared UI tests passed; focused account lookup/Payments/Teller run passed 43 tests. Evidence: `../../logs/shared-ui-final-results.json` and `../../logs/account-lookup-results.json`.
- [x] Backend compiled classes and 904 provider tests passed without an executable application JAR/WAR. Includes 7 teller maker-checker and 4 open-work tests. Evidence: `../../logs/backend-compile-and-test.log`.
- [x] New teller requests capture original cashier, teller, office and banking date. Changed/unrecorded drawer or changed banking date blocks execution before posting; legacy approvals are not assigned invented history. Regression tests passed; real MySQL migration 0185 and request context capture passed.
- [x] End-of-day counts are cashier-specific and use banking dates, including older unfinished work. Pending review, awaiting execution and executing are separate counts. Actual local request created on 5 December against banking date 3 December counted correctly and blocked closing both before and after approval.
- [x] Originating maker can withdraw only an unexecuted pending/approved request, through a styled popup with a required reason. Checker identity, decision and timestamp remain intact. The latest in-app browser withdrawal automatically cleared the outstanding count; API execution stayed blocked. Account 7 remained 901.00 and drawer 10 remained 1.00. Evidence: `../../logs/teller-context-prepared.json`, `../../logs/teller-context-acceptance.json`, screenshots 99–100.
- [x] Closing is blocked while teller/vault requests or transaction outcomes remain unresolved. Posting checks now reject a cashier already closed for the banking date. Office access is checked for EOD reads and closure; regression coverage includes a different office and pending/approved/executing states. Complete real close/reopen and external-failure acceptance is still open below.
- [x] Receipt reopening, office scope and print/reprint counters passed. Actual API audit changed only receipt audit metadata; physical printing was not performed. Evidence: `../../logs/receipt-scheduler-acceptance.json`.
- [x] Operations alert and webhook schedulers establish each tenant's business database/date context after startup, isolate failed tenants and restore thread context. Three regressions passed; the running stack created the pending NPS alert in the business database without the old tenant-registry errors. No external webhook delivery was enabled.
- [x] All three requested folders passed write/read/delete probes. Existing source content matched 6,063 backend and 3,488 frontend accepted-baseline hashes with zero mismatches. `../../logs/latest-source-preservation.json`. Latest source batch has not been applied or pushed.
- [ ] Complete real teller vault allocation/return, close-day/variance/reopen and external-transfer failure/recall walkthroughs. Replace remaining native confirm/prompt dialogs. Review daily transaction totals that still rely on wall-clock timestamps and branch-level closure concurrency.
- [ ] Finish every remaining menu, linked page and form, including Accounting, Products, Operations, Self service, Help/Settings and final customer/loan/report regressions. Self-service Task Management and App configuration profile settings have validated local checkpoints; broader provisioning and customer-app branding/publishing remain open.
- [ ] Resolve the broad frontend legacy test/style/dependency findings and complete full backend compatibility/deployed acceptance. Focused passing checks do not close these gates.
- [ ] Obtain authoritative final NPS cancellation confirmation and live NPS directory/schema/gateway certification. Local simulator acceptance does not establish final provider confirmation.
- [ ] Review the full staged candidate diff, apply only reviewed changes with backup/hash guards to the actual E: repositories, and repeat required checks there before any push. No application JAR/WAR or push in this batch.



Updated 5 December 2026. Work is validated in `E:/ChatGPT/Codex/ui-local-validation-20261204` before selective application to `E:/Source/2026/bancro`. Preserve every existing uncommitted change. No application JAR/WAR; local builds, tests and screenshot review precede publication.



## Exact approved references



- [x] Save and verify the three user-supplied reference images byte for byte.

- [Dashboard](design-reference/01-approved-dashboard.jpg)

- [Forms and actions](design-reference/02-approved-forms-and-actions.jpg)

- [Navigation, records and feedback](design-reference/03-approved-navigation-records-feedback.jpg)



## Implementation and acceptance



- [ ] Shared design: local rounded typography, logo, colours, spacing, borders, panels and responsive sizing.

- [ ] Shared controls: icon buttons, input/select/date/amount controls, validation, read-only/disabled/busy states, uploads and notes.

- [ ] Navigation: sidebar, header, customer menu, icon tabs, keyboard access and mobile/collapsed views; preserve every existing destination and permission.

- [ ] Records: tables, statuses, filtered counts, backend paging and full-result CSV/PDF exports.

- [ ] Feedback: confirmations, detail drawers, notifications and distinct loading/empty/error/retry states.

- [ ] Dashboard: match the approved hierarchy and panels, repair report metadata, validate office/permission scope and actual totals.

- [ ] Customers and KYC: profile panel, parties, evidence, accounts, documents, activity and all customer actions.

- [ ] Teller: drawer prerequisites, transactions, approvals, cash control, balancing, receipt and end-of-day.

- [ ] Payments: bank/rail status, beneficiary checks, approvals, requery/reversal and transaction details.

- [ ] Settlement and reconciliation: batch/GL/provider references, fees, exceptions, resolutions and history.

- [ ] Operations: grouped configuration, readiness, safe-off/live restrictions, permissions and clear results.

- [ ] Accounts, loans, savings, deposits, shares, products and accounting: every route, dialog, wizard and action.

- [ ] Reports and administration: all 48 reports and all 13 spreadsheet issues remain tracked in BANCRO_MASTER_TASKS.md; recheck their workflows after UI changes.

- [ ] Complete route/control inventory with evidence for each interface; no completion by CSS/source scan alone.

- [ ] Frontend production build, full unit suite, lint and security/compatibility checks pass.

- [ ] All backend compilation/test sources and required tests pass without an application JAR.

- [ ] Desktop/mobile screenshot review and local workflow regression pass.

- [ ] Review the exact workspace diff, apply only validated files using source-hash guards and preserve pre-existing edits.

- [ ] Publish to frontend development/backend bancro only after local validation; verify deployments and remaining live acceptance.



## Validated checkpoints (not whole-interface sign-off)



- [x] Write probes succeeded in all three requested E: folders.

- [x] Other editing chat stopped and saved its handover; source baselines preserve dirty and untracked files.

- [x] Initial frontend production/offline-font build passed; later changes need another build.

- [x] Authenticator, joint-account and data-form static checks passed on the initial snapshot.

- [x] Five Teller/sidebar real-template checks and their stylesheet lint passed after fixture/rule-order corrections.

- [x] Classes-only backend runtime compiled and started against the isolated local database.

- [x] Captured real local login, Home, Teller, Dashboard and Activity screens; they are progress evidence, not complete visual acceptance.

- [ ] Full frontend rerun: 369 failing and 431 passing tests (800 total; latest full run before the focused camera/icon fixes); unchanged legacy fixture failures remain open. Changed header/sidebar suites pass.

- [x] Backend compilation/test sources and provider test suite passed: 839 tests; no application JAR/WAR. Local coverage agent disabled by the existing isolated harness; CI coverage remains unvalidated.

- [x] Dashboard metadata repair passed 31 transaction/query checks, including preserved totals, branch scope, custom SQL, missing definitions and duplicate prevention.

- [x] Dashboard metadata repair passed normal application startup and all eight report APIs; actual screen shows report data. Full dashboard visual/metric scope acceptance remains open.

- [x] Shared typography/control/sidebar foundation batch passed an optimized frontend production build, changed stylesheet lint and 24 focused UI tests.

- [x] Reviewed actual Home, Teller prerequisite and Dashboard progress screenshots; incomplete report data and further design work remain open.



The original migration progress document remains at E:/ChatGPT/Codex/BancroCore.Api/docs/BANCRO_REPORTS_PROGRESS.md and is absent from the current E:/Source backend. It is historical. Current master tasks, handover and this checklist govern ongoing acceptance.



## 5 December — shared shell and internal pages



- [x] Shared header production build, changed stylesheet lint and 19 focused unit tests passed before sidebar extension.

- [x] Ten actual desktop/mobile header workflow checks passed: fit, keyboard Escape/focus, account actions, notifications, drawer opening/closing, mobile search and actual sign-out.

- [x] All eight dashboard report APIs returned HTTP 200 with native data after normal application startup.

- [x] Actual E:/Source files still match every recorded handover hash; no pre-existing edits were overwritten.

- [x] Inline parent/submenu rollout passed 23 focused tests and five real browser checks covering desktop, collapsed, mobile, current route and permission handling. All 29 previous destinations preserved. Dashboard is first, followed by Home.

- [ ] Review every internal template and its loading/empty/error/edit/permission states; source inventory is BANCRO_INTERNAL_PAGE_INVENTORY.json, not visual acceptance.



- [x] Rechecked all 48 replacement report APIs: backend paging, full CSV row counts and PDF generation pass locally; no active Pentaho catalogue entries. This does not replace populated financial parity or deployed acceptance.

- [x] Full application and test TypeScript lint plus all 664 HTML files passed after shared-shell changes.

- [ ] Existing stylesheet backlog: 337 lint issues across 55 files; changed shell/control styles pass.

- [ ] Complete the remaining 660-template page inventory and resolve the full frontend unit-suite failures before publication.



## 5 December — Dashboard-first review batch



- [x] Dashboard is the first main menu and Home is second; verified in actual desktop and mobile navigation.

- [x] Six navigation and eleven shared-header browser checks passed, including account keyboard focus, mobile search and sign-out.

- [x] Fixed the missing FormsModule import in SharedModule; actual Activity page-size changes now reach the backend and the loading bar settles without Angular runtime errors.

- [x] Pagination, Activity and footer checks passed: 23 tests. Pagination tests exercise the real module scope and a native select change; footer subscriptions stop on destruction.

- [x] Refreshed production build, application/test TypeScript lint and all HTML lint passed after the shared-module fix.

- [x] Captured ten requested real internal screens: client directory/profile/KYC, reports catalogue/parameters/result, admin Teller directory/detail/cashiers/create form. No forms submitted; all ten captures had zero Angular runtime errors.

- [x] Reviewed all four additional shared-module/pagination/footer changes against E:/Source; all 9,536 original source-file hashes still matched before application.

- [x] Applied the reviewed 39-file shell/dashboard batch to both E:/Source repositories; every copied hash verified. Previous contents retained in E:/ChatGPT/Codex/ui-local-validation-20261204/source-backup-shell-20261205. No push.

- [ ] Client directory/profile general tab, report catalogue/filters/results and admin Teller screens need the remaining approved native layout work. These screenshots are current-state evidence, not final UI acceptance.

- [ ] Release gate remains open: full frontend suite has 369 failures and 431 passes (800 total; last full run before subsequent focused fixes); global stylesheet backlog remains 337 issues across 55 files. No push or application JAR/WAR.





## 5 December — client profiles, report tables, joint-client search and icons



- [x] Client identity is a full-width top bar; approved grouped menus are Customer details, KYC & documents, Notes & forms, plus separate Actions. Five component checks pass; 27 original action handlers and 14 route links remain preserved with permission guards.

- [x] Removed the shared route width cap; measured client/report/admin Teller containers at desktop widths and the client profile at 390px and 1920px. Every individual page/state still requires its own acceptance.

- [x] Native report library, filter form, result table, backend pagination and export controls passed ten focused component checks and report-filter regressions. Date controls retain Date objects and object-valued dependent selects remain intact.

- [x] Initialized optional report export controls before filter HTTP requests to prevent Angular render/progress-subscription errors; tested the configured repository-export state.

- [x] Joint-account party lookup searches exact numeric client IDs and bounded name/client-number matches, displays name/ID/number/office, and requires selecting a result before linking. Existing role/account/office rules remain server-enforced.

- [x] Joint-client and customer-icon suite: 18 passing tests, including duplicate removal, denied/missing IDs, server failures, cancellation, keyboard selection, edited-selection invalidation, unchanged joint payload, and duplicate-submit blocking. Nine existing joint-withdrawal regressions also pass.

- [x] Replaced 38 legacy customer icon-font elements with registered SVG icons; added icons to identity facts and account section headings. The camera icon is registered. Actual customer details and expanded Actions contain no missing SVG icons or legacy icon-font elements.

- [x] Actual local browser search checks pass for exact client ID, name lookup, explicit selection, edited selection, no results and mobile width. No client links or financial transactions were submitted by the screenshot tests.

- [x] Refreshed optimized frontend production build, application/spec TypeScript lint, all HTML lint and changed styles passed. Final fixture-only settings corrections passed the focused suite afterward.

- [x] Clicked CSV and PDF exports from page 2 of Client Listing. CSV contained all 1,115 matching data rows; both requests omitted paging parameters and PDF bytes were valid. Evidence: ui-local-validation-20261204/screenshots/report-export-ui-checks.json and report-exports/.

- [x] All 48 migrated report workflows passed through actual library links, including the two names with parentheses. Each rendered native filters, returned HTTP 200, bounded results to the backend page and exposed pagination with no Angular runtime errors. Zero-result reports are workflow checks, not financial-data parity. Evidence: screenshots/all-report-ui-checks.json.

- [x] Source preservation audit before this batch: all 6,061 backend and 3,482 frontend accepted file hashes matched.

- [x] Reviewed and applied the 36-file pages/search/icon batch to the actual frontend repository. All copied hashes verified; original source contents retained in source-backup-pages-20261205. Existing permission directives, customer destinations and action handlers match the source baseline. No push.

- [ ] Remaining UI rollout, full frontend failing-suite repair, global stylesheet backlog, deployed financial parity and live/CI acceptance remain open. No push and no application JAR/WAR.



Progress screenshots: ui-local-validation-20261204/screenshots/30-customer-icons.png, 31-customer-actions-icons.png, 32-joint-client-search.png, 33-joint-client-selected.png, 34-joint-client-mobile.png, 35-customer-account-icons.png, and 36-report-exports.png. These are actual local browser-test captures using isolated database data; the in-app browser remains unavailable in this chat.





## 5 December — native directory and teller forms



- [x] Native customer directory validated with backend search, sorting, page changes, correct filtered totals, explicit loading/empty/error/retry states and keyboard-accessible profile links. Search resets the backend page once; superseded requests are cancelled. Create/import permission guards remain intact.

- [x] Client IDs are visible beneath names. Removed the old unconnected Show Closed Accounts checkbox; no client-side filtering of a paged dataset was introduced.

- [x] Teller create/edit forms use native controls in a responsive full-width grid. Existing office restrictions and required/date validations remain; saving blocks duplicate submissions and preserves entered Date values on errors.

- [x] Directory/client-lookup suite: 14 tests passed. Teller/native-date suite: 13 tests passed. Production build, app/spec TypeScript lint, HTML lint and changed styles passed.

- [x] Actual desktop/mobile directory and teller form checks passed with zero Angular runtime errors; evidence: screenshots/directory-teller-captures.json, screenshots/37-client-directory-native.png through 41-admin-teller-edit-native.png.

- [x] Actual local teller create/edit requests both returned HTTP 200. Re-read persisted values to verify dates, fixed office and status update, then removed only the generated test teller and confirmed HTTP 404. Existing teller records were retained. Evidence: screenshots/teller-save-checks.json.

- [x] Applied the reviewed 17-file directory/teller batch to E:/Source and verified every copied hash. Original contents retained in source-backup-directory-teller-20261205; no push.

- [ ] Latest full frontend run before this directory/teller batch: 814 tests, 446 passed and 368 failed. New client/profile/report checks pass; many remaining failures are legacy fixtures missing route data/settings. Required full-suite repair remains open.

- [x] Customer performance-summary 404 repaired and verified locally; see the summary checkpoint below. Remaining customer actions and page states still need acceptance.





## 5 December — customer performance summary



- [x] Repaired the seeded trailing-space report/permission metadata while preserving existing permission identities, grants and custom SQL. Twenty-seven transaction/query checks passed, including office restrictions, missing clients and clients with no active accounts.

- [x] Restored the internal core Table summary without adding it to the report catalogue. Four database-backed regression tests verify the exception stays limited to the exact internal report; disabled/retired reports, non-core definitions and self-service access remain excluded.

- [x] Backend compilation/test sources and all 843 provider tests passed without an application JAR/WAR. The existing local harness disables the coverage agent; CI remains a separate gate.

- [x] Customer summary loads independently of the account tables, with loading/error/retry and denied-access states. Failed requests never become fabricated zero figures. Six UI tests and changed stylesheet lint passed.

- [x] Frontend production build, app/spec TypeScript lint, all HTML lint and five profile tests passed. Full frontend run: 833 tests, 466 passed and 367 failed. Those failures remain an open release gate.

- [x] Normal local startup applied migration 0183. The corrected endpoint returns HTTP 200, numeric parameter validation returns 400 for invalid text, a missing client returns no rows, and a client with no active accounts returns one zero-valued row.

- [x] Desktop/mobile customer figures match independently queried database values; SVG icons render, cards fit the mobile width and both captures have zero Angular errors. Evidence: ui-local-validation-20261204/screenshots/customer-summary-checks.json and 42-customer-performance-summary.png / 43-customer-performance-mobile.png.

- [x] Re-ran all 48 report APIs after the backend change: paging, complete CSV row counts and PDF generation passed; no legacy Pentaho report is active. Evidence: C:/workspace/bancro-test-runtime/local-stack/report-api-checks.json. Populated financial parity and deployed acceptance are separate gates.

- [x] Pre-application preservation audit matched all 6,061 backend and 3,488 frontend accepted source hashes.

- [x] Applied the reviewed 11-file customer-summary batch to E:/Source and verified every copied hash. Previous source contents are retained in source-backup-client-summary-20261205. Existing account-action method syntax trees and account-table markup are preserved. No push.

- [ ] All-page compliance is not complete: remaining page/state review, full frontend test repairs, global stylesheet issues and live/CI acceptance remain open. No push.





## 5 December — AppQuest Solutions login attribution



- [x] Updated the login footer to Your banking workspace. Powered By AppQuest Solutions., following the user's final wording and capitalization.

- [x] Reviewed the one-line template change; HTML lint passed and the running local app rebuilt. Verified the exact visible text in the in-app browser. Screenshot: ui-local-validation-20261204/screenshots/44-login-appquest.jpg.

- [x] Applied the guarded footer/documentation update to E:/Source with backup and hash verification; all other login markup is retained. No push or application JAR/WAR.





## 5 December — additional screenshot requests (in progress)



- [ ] Redesign photo/signature upload with native file selection, drag/drop, preview, validation and retained errors; repair signature storage so it never replaces the profile photo, and verify signature viewing/replacement.

- [ ] Replace all 25 existing stepper navigation headers with the approved labelled icon tabs. Preserve required-step validation, dynamic sections, entries, review and Next/Previous behaviour.

- [ ] Add icons to all remaining buttons during each page migration; immediately fix customer account toggles, collateral control, currency-neutral repayment and explicit account-type badges.

- [ ] Rebuild the loan overview using approved summary cards, a readable balance table and grouped details. Preserve monetary values, currency formatting, scope and actions.

- [ ] Build, run focused behaviour checks and inspect desktop/mobile screenshots before guarded application to E:/Source. Full release checks remain required before push.



## Active review additions — 5 December



- [ ] Apply consistent loan subpage margins and format Account Details.

- [ ] Repair and verify the complete repayment schedule CSV download (legacy endpoint returned 404).

- [ ] Format Transactions, add every missing button icon, and make Journal Entries usable.

- [ ] Make Add Collateral and Reschedule proper dialogs with validation and error recovery.

- [ ] Use currency-neutral Sell Loan / Buy Back and other loan action icons.

- [ ] Refine the Actions menu spacing, icons, and nested groups.

- [ ] Refine sidebar grouping, alignment and selected states; keep Dashboard first and inline submenus.

- [ ] Validate all changes locally, review guarded source diffs, then apply without losing existing changes.





## 5 December — current validation and menu walkthrough



This checkpoint supersedes older test counts above. Current shared UI changes remain staged; earlier applied batches and pre-existing source edits are preserved. No push or application JAR/WAR.



- [x] Rechecked write access in all three requested E: directories using temporary create/read/remove probes.

- [x] Classes-only backend compile and test run passed: 847 provider tests, including payment pagination beyond 100 records, deterministic ordering, filtered counts, bounds and permission checks.

- [x] Shared UI checkpoint passed optimized production compilation, app/spec TypeScript lint, 666 HTML files and 139 focused behavior tests. Later payment/wizard changes require the next build.

- [x] Payments request/paging/shell checkpoint passed 12 focused tests. Real in-app browser verified sidebar retention, empty/error distinction, request popup, cancellation and default Overview after login; screenshots 70 and 71. Popup nested scrolling found during visual review is being repaired.

- [x] Reconciliation header, icon metrics and empty states render in the in-app browser without console errors; screenshot 72. This is not full workflow acceptance.

- [x] Customer charges and all five closed-account buttons open category-specific popups. Repayment, collateral and reschedule dialogs cancel back to the record. Image selection decodes a real local preview and removal clears it. Evidence: screenshots 58–66; focused tests in shared-ui-focused-tests.log.

- [ ] Finish Payments: popup fit at desktop/mobile, populated lifecycle, permission denial, failure/retry, approval/requery/reversal, retained draft and duplicate prevention against local APIs.

- [ ] Fix Reconciliation date/rail scope across summary, batch and exception lists; remove capped lists through backend paging; replace browser prompt with validated acknowledgement popup; test resolution/reopen and audit behavior.

- [ ] Revalidate all 25 wizard instances after icon-tab conversion, including required steps, dynamic sections, review, back/next, save errors and narrow viewports.

- [ ] Verify stored signature upload/view/replacement end to end; photograph and signature must remain separate.

- [ ] Complete frontend release gates: last full run 833 tests, 466 passed / 367 failed; latest global stylesheet audit 283 findings across 54 files. Security/dependency and CI/deployed acceptance remain open.

- [ ] Review exact candidate changes, back up current source contents, guard every accepted source hash, apply only validated files and verify copied hashes.



Menu walkthrough order (each item includes all linked forms, dialogs, grids, permissions, state transitions and responsive checks; no menu is fully signed off yet):



- [ ] Overview — default login, scoped figures, chart filters, five recent links, quick actions and activity.

- [ ] Home — every shortcut, navigation, return routes and responsive cards.

- [ ] Customers — directory, create/edit/import, profile, KYC, parties/joint IDs, photos/signatures, documents, notes/forms, charges and every account product/action; Groups and Centers with their child workflows.

- [ ] Teller — workstation setup, drawer, cash movements, transactions, approvals, receipts, balancing/close; Teller operations, cashiers and allocation forms.

- [ ] Payments — history, server filters/pages, new request, bank checks, lifecycle actions and ISO preview.

- [ ] Reconciliation — filters, batches/details, matching, exceptions, acknowledgement, reopen and history.

- [ ] Bancro reports — all 48 report filter/result/export workflows after final shared styles; CBN rendition and XBRL links.

- [ ] Accounting — overview, journals/search/detail/create/reverse, frequent postings, chart of accounts and linked configuration.

- [ ] Products — every loan, savings, fixed/recurring deposit, share and charge create/edit/view form and tab.

- [ ] Operations — workspace, activity trail, users, Organization, System, templates, imports and all linked administration forms.

- [ ] Self service — users, application configuration and task management links/forms.

- [ ] Help, Settings and account controls — preferences, security/setup routes, notifications, search, sign-out and return navigation.



The 48 reports and 13 workbook issues have prior local acceptance recorded individually in the backend BANCRO_MASTER_TASKS.md. The latest UI regression does not replace those records or deployed acceptance. Every newly claimed workflow completion must link its evidence here.





### Payments / Reconciliation walkthrough findings



- [x] Payment popup fits desktop and 390px mobile with a single content scroll area and visible footer; screenshots 73–74.

- [x] Actual isolated simulator instruction BNC-A15BAF7DAEB145138A7A completed CREATED → UNKNOWN → SUCCESS → REVERSED; screenshot 75. No real payment rail was used.

- [x] Actual NIP simulator enquiry returned the test beneficiary; instruction BNC-E4EC11FFD39E458CB789 was created and submitted successfully. Compact row action menu validated on populated data; screenshot 76.

- [x] 23 Payments/footer/shell checks passed after successful-request reset, per-row duplicate prevention, compact actions, cancellation popup and optional build-metadata handling.

- [x] 12 Reconciliation UI/API-contract tests and 853 backend tests passed at the pagination checkpoint. A later actual MySQL walkthrough exposed a separate reconciliation lookup bug; the following fixes need their next run.

- [ ] Validate the repaired SQL separator in payment lookup: actual Reconcile returned HTTP 500 (`whereprovider_reference`). Retry the existing local batch SIM-NIP-20261205-115F9709 after classes restart; do not create a duplicate.

- [ ] Validate excluding PENDING lines from exception lists/counts and preventing premature acknowledgement. The generated test batch is currently PENDING, with no successful reconciliation yet.

- [ ] Complete actual acknowledgement/reopen and filtered-list checks, verify persisted audit records and unchanged financial amounts.

- [ ] Operations follow-up: background Bancro operations/webhook schedulers query tenant-business tables through the tenant registry datasource (`bancro_local_tenants`), causing missing-table errors. Fix proper tenant context and validate before Operations sign-off.

- [ ] Finish batch-detail table pagination and remaining payment rail/provider failure and permission states.





### Account lookup and mandatory maker–checker — current checkpoint



- [x] Shared account picker wired into Payments, Teller source/destination, Operations quote, card issue and account assignment. Full account numbers automatically populate the account name; customer-name/client-ID results require selection. Change immediately clears the old customer and account value.

- [x] Scoped backend paging supports customer names, client IDs/numbers and account numbers; preserves leading zeros, excludes term deposits, returns real status/product/office/balance and prevents out-of-office lookup. Corrected both teller queries that referenced nonexistent savings.office_id.

- [x] 29 lookup/Payments/Teller tests passed, including cancellation of stale searches, clear/reset, required selection, inactive accounts, errors, server offsets and duplicate/same-account posting guards; changed selector stylesheet passed.

- [x] Backend classes/test checkpoint passed 860 provider tests. Frontend production build, app/spec TypeScript checks and 142 shared UI tests passed. HTML formatting findings were fixed; all 667 HTML files now pass.

- [x] Actual local in-app browser: full account number filled the correct name, name search paged seven records, client-ID search selected client 19, Change cleared old details, and 390px mobile had no horizontal overflow. Screenshots 77–79. Local test accounts only; no transaction submitted.

- [ ] Reconciliation SQL fix now reaches the audit write, where the real database exposed a second defect: long batch status exceeds activity.status width. Compact audit classification retains the full batch status in details; regression and browser replay are in progress.

- [ ] Mandatory maker–checker requested: remove threshold/no-policy bypass; deny self-approval, rejected/unapproved submission, simulator bypass and concurrent double decisions; provide review/approve/reject UI, required rejection reason, identities/times/history and local two-user acceptance.

- [ ] Teller approval must retain the originating maker/cashier context; validate approved execution without using the checker’s drawer.

- [ ] Review and guarded application of this staged batch remain pending. No push or application JAR/WAR.


- [x] Mandatory maker–checker checkpoint: 871 provider tests and 33 lookup/Payments/Teller UI tests passed; app/spec TypeScript checks and all 667 HTML files passed. Source-account and authoritative beneficiary additions need the next run.
- [x] Independent payment decisions retain maker/checker identities, timestamps, reason and status history. Same-maker, missing checker permission, repeated decisions and rejected/unapproved simulator/provider submissions are covered by tests.
- [x] Teller decisions no longer execute under the checker: the original maker executes the approved immutable request; atomic execution claim prevents double posting. Three database-backed checks passed.
- [ ] Actual two-user browser acceptance for payment approval/rejection/submission and teller execution; review permissions, account scope and concurrency beyond focused tests.
- [ ] Require independent approval for subsequent payment reversal/return/cancellation requests as well; current instruction approval must not be reused as approval for a new financial action.

### Latest verified build checkpoint — 5 December 2026

- [x] Latest backend classes/test run passed 873 provider tests, including source-account access/status checks and bank-confirmed NIP beneficiary names. Evidence: `../../logs/backend-results.json` and `../../logs/backend-compile-and-test.log`.
- [x] Latest optimized frontend production build, application/spec TypeScript lint, all HTML lint and 142 shared UI tests passed. The separate lookup/Payments/Teller suite passed 33 tests. Evidence: `../../logs/shared-ui-final-results.json` and `../../logs/account-lookup-results.json`.
- [ ] Restart the isolated runtime with these latest classes and complete the two-user maker/checker and reconciliation browser checks. Passing automated checks does not close these workflow items.
- [ ] Complete all menu walkthroughs, remaining whole-project test/style/security gates, final source-preservation review and guarded application. This staged batch has not been pushed; no executable application JAR/WAR was built.


### Two-user browser acceptance and reconciliation — 5 December 2026

- [x] Real maker `bancro` created simulator instruction BNC-5808FD59CDCA49CA8F86; restricted checker user 32 independently approved it, and the maker completed simulator execution. Identities, timestamps and review note were persisted. Screenshots 81–82; `../../logs/payment-reconciliation-browser-audit.txt`.
- [x] API guards denied maker self-approval, unapproved simulation/submission, unsubmitted requery and blank rejection. `../../logs/payment-maker-checker-api-guards.json`.
- [x] Fixed restricted-checker login to Overview without granting office-directory permission. Office filters use the authenticated user's own office when broader access is absent. Real login passed; 147 shared UI checks passed.
- [x] Replayed the existing reconciliation batch SIM-NIP-20261205-115F9709 successfully on MySQL after the query and audit-width fixes. Pending lines stayed out of the exception queue; reconciliation exposed the unmatched line. Actual acknowledgement and reopening persisted their reasons and history; source-account balance stayed 900.00. Screenshot 83 and persisted audit log above.
- [ ] Payment rejection with a valid reason still needs actual browser acceptance, alongside the tested validation and permission guards.
- [ ] Separate approval queue for reversal/return/cancellation is implemented in the staged copies; backend/API/UI checks and two-user execution are in progress. Do not treat the initial payment approval as approval for these subsequent actions.
- [ ] Scope Recently opened storage to each authenticated user; restricted-checker walkthrough exposed shared browser history between local users.
- [ ] Reconciliation detail pagination, provider failure states, teller two-user execution, all remaining menus and final source application remain open. No source push or executable application JAR/WAR.


### Validated payment and settlement checkpoint — 5 December 2026

- [x] Separate reversal approval completed in the in-app browser: maker request -> restricted checker approval -> originating maker execution. Repeated execution returned the original record; no duplicate posting. Screenshot 85; `../../logs/payment-action-browser-audit.json` and `../../logs/payment-action-api-guards.json`.
- [x] Initial payment rejection completed with a valid reason, identities and times. Both UI actions and API submission/simulation remain blocked. Screenshot 86; `../../logs/payment-rejection-browser-audit.json`.
- [x] Recently opened now uses user-and-tenant ownership, strips URL query/fragment data, bounds storage to 100 entries, and ignores unowned legacy history. Four isolation tests passed; actual checker login showed an empty recent list instead of the maker's customer pages.
- [x] Footer no longer requests restricted configuration/business-date data for the checker. Its permission regression passed in the 34-test payment/footer/shell suite.
- [x] Settlement detail now uses server paging. Actual MySQL and in-app browser verified 23 synthetic lines on pages 1–10, 11–20 and 21–23, stable totals, out-of-range results, bounds and rail/date filter reset. Pending fixture lines stayed outside the exception queue. Screenshots 87–89; `../../logs/reconciliation-detail-pages.json`. All 16 reconciliation UI checks passed.
- [x] Frontend production build, application/spec TypeScript checks and all HTML checks passed after the pending-provider UI change. The latest shared UI run passed 151 tests. `../../logs/menu-approval-final-results.json` and `../../logs/shared-ui-final-results.json`.
- [x] Actual-source preservation check matched 6,063 backend and 3,488 frontend files with zero unexpected changes. `../../logs/payment-batch-source-preservation.json`.
- [ ] Finish NPS return/cancellation browser acceptance. The local NPS directory was empty; one clearly named synthetic simulator participant was installed locally. The first approved NPS test instruction remains unsubmitted after XML generation rejected the runtime's old Xerces provider. The JDK-factory fix and XXE regression are under validation; retry the same idempotency key.
- [ ] Final provider-confirmed cancellation, live NPS schema/gateway certification, teller two-user execution and all remaining menu walkthroughs remain open. This local simulator validation does not certify live rails.
- [ ] Review and apply the latest staged source batch with backups/hash guards, resolve the broader legacy test/style/security gates, and run final source checks before any push. No executable application JAR/WAR was built and no push was made.


### NPS and teller acceptance — latest verified checkpoint, 5 December 2026

- [x] The original approved NPS fixture submitted successfully after selecting the secure JDK XML factories. The runtime reporting parser had rejected the required external-access restrictions. External-entity rejection tests passed; no XML security restrictions were removed.
- [x] Separate local NPS RETURN and CANCEL requests passed independent checker approval, maker-only execution and replay checks. Return is REVERSED; cancellation remains UNKNOWN / awaiting provider confirmation. Repeat recall and original-payment requery are blocked while that action awaits confirmation. Screenshots 90–91; `../../logs/nps-action-acceptance.json`.
- [x] Backend compile/test checkpoint passed 892 tests, including office-scoped teller commands, maker-owned idempotency, and serialized vault decisions. `../../logs/backend-compile-and-test.log`. The receipt fixes added after this checkpoint require the next run.
- [x] Teller approval queues remain visible without a cashier assignment. Failed requests show an error rather than an empty queue. The account lookup / Payments / Teller suite passed 41 tests.
- [x] Actual in-app browser: maker user 33 submitted BNC-CMD-DA74E0D11B1E40, checker user 34 approved without a drawer, and maker 33 executed using cashier 10. Receipt BNC-20261203-0001-000001 and replay remained unchanged. Test savings account 7 moved from 900.00 to 901.00 and maker drawer from 0.00 to 1.00; these are isolated local test postings. Screenshots 92–93; `../../logs/teller-two-user-browser-audit.json`.
- [x] All three requested write-access probes passed. Actual source repositories still match 6,063 backend and 3,488 frontend baseline hashes; no uncommitted source file was overwritten. `../../logs/latest-source-preservation.json`.
- [ ] Validate final teller receipt reopening, office scope, print/reprint counter and shared card-title styles; latest build/test run in progress.
- [ ] Teller follow-up: capture original drawer and business date in staged commands so a later cashier reassignment cannot change the execution context. Correct end-of-day pending counts: current date filtering misses requests when business date differs from wall-clock date, and the count is not cashier-specific. Review close-day gates and external-transfer failure/recall flows.
- [ ] Finish authoritative provider cancellation confirmation and live NPS directory/schema/gateway certification. Current simulator request acceptance is not final provider confirmation.
- [ ] Complete remaining menu/link/form walkthroughs, scoped navigation, operations scheduler tenant context, whole-project test/style/security gates, source batch review/application and final regression before push. No application JAR/WAR or push.
