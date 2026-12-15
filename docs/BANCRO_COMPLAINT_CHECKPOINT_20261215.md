# Validated complaint fixes — 15 December 2026

## Current acceptance register

**31/32 accepted locally; one deferred item.** Original CC-01–30: 29 accepted, one deferred.

- [x] CC-09: product/account create/edit and GLIM/GSIM saved drafts with final submission integration validated locally.
- [x] Remaining transaction-action styling: 54 templates updated and built; representative browser and responsive checks pass.
- [ ] CC-05: dev-specific signature failure remains deferred by the user; local rendering passes.

The dated sections below preserve historical evidence; their counts do not override this register.

This batch publishes previously validated local fixes. It does not certify Test/Production behavior or close all customer complaints.

- [x] Corporate onboarding draft save/resume, continued KYC sections and separate maker/checker lifecycle.
- [x] Tagged accounting rule validation independently handles debit and credit legs.
- [x] Journal account-reference picker searches permitted account types with backend paging; a reference does not initiate a debit.
- [x] Pending Groups/Centers remain listed and searchable, with accurate counts and readable status. Center creation and group profiles use the agreed layout.
- [x] Fixed-deposit projected WHT respects currency decimal precision. Transaction amounts use grouped currency precision.
- [x] Local validation: combined frontend regression suite 84/84; backend onboarding, tag-rule, account-reference and deposit-display regressions; desktop/mobile UI evidence and synthetic financial reconciliation.

## Historical publication checkpoint: 19 were open

- [ ] CC-01 partial-liquidation complete acceptance.
- [ ] CC-02 existing-investment top-up complete acceptance.
- [ ] CC-03 effective-rate change complete acceptance.
- [ ] CC-04 active tenor/maturity adjustment.
- [ ] CC-05 reported dev signature-view failure.
- [ ] CC-09 saved drafts across other multi-step workflows.
- [ ] CC-10 application-wide amount input/display/export formatting.
- [ ] CC-11 field/action-specific errors and retained input.
- [ ] CC-12 requested-report inventory and availability.
- [ ] CC-13 report columns and labels.
- [ ] CC-14 readable report output formatting.
- [ ] CC-15 report reconciliation and full filtered exports.
- [ ] CC-16 per-report preview/download evidence.
- [ ] CC-17 all GL selectors searchable by code/name.
- [ ] CC-18 GL report preview and export parity.
- [ ] CC-20 independent debit/credit choices.
- [ ] CC-21 all eligible journal bank-account choices.
- [ ] CC-22 multiple-journal selection workflow reproduction.
- [ ] CC-30 searchable transfer account selection.

Register: 13/32 locally accepted, 19 open. Screenshots and detailed local evidence are maintained in the workspace BANCRO_REPORTS_PROGRESS.md. Further work remains local until separately authorized for publication. No application JAR/WAR was built.

## Subsequent local follow-up — current status 15/32 accepted, 17 open

- [x] CC-20 independently selected debit/credit GLs validated with balanced and reversed local journals.
- [x] CC-17 searchable GL controls completed across the application, including product accounting, provisioning criteria, mappings, GL parents, shared popups and report filters. Report metadata migration 0201 adds codes without changing the 98 local GL IDs or overriding customized parameter SQL.
- [x] Account selector rollout covers 77 fixed fields across 28 templates plus shared popup/report controls. Original account IDs, eligibility lists, disabled states and multiple selections are retained.
- [x] Transfer customer changes refresh the account list; stale requests/selections are discarded. Template refresh no longer removes entered amount/date/description. Pending/uncertain responses guard against immediate retries.
- [x] Focused regression results: 126/126, final sweep 49/49, final clipboard/report suite 38/38 (overlapping suites). Seven live report migration checks pass. Final local frontend build `18f1ee04b7d828e2`; application lint and 643 HTML templates pass with existing warnings.
- [x] Actual in-app evidence includes product and popup GL search, report code/name filtering and immediate pasted-code selection, desktop transfer account labels and 390 px mobile layout.
- [ ] CC-30 financial acceptance remains open pending transfer eligibility/posting checks. Other open IDs: CC-01–05, CC-09–16, CC-18, CC-21, CC-22.

Evidence is in `E:/ChatGPT/Codex/customer-complaints-20261215`, including `searchable-report-gl-codes.jpg`, `searchable-report-gl-pasted.jpg`, `searchable-transfer-account.jpg`, `searchable-transfer-mobile.jpg` and `report-gl-search-evidence.json`.
This follow-up is unpublished. Actual source repositories and previously pushed heads are unchanged. No application JAR/WAR was built.

## CC-30 local acceptance — 15 December 2026

- [x] Searchable transfer account identity and eligibility validated in the in-app browser.
- [x] 8 backend tests and 19 live synthetic API/accounting checks pass, including no-change rejection cases and balanced NGN 1.00 transfers. Original balances restored by an explicit return transfer.

Current register: 16/32 locally accepted, 16 open (CC-01–05, CC-09–16, CC-18, CC-21, CC-22). Evidence: cc30-transfer-live.json and transfer-eligible-account-search.jpg in customer-complaints-20261215. Local only; no publication or application JAR/WAR.


## Report inventory, samples and GL preview accepted locally — 15 December 2026

- [x] CC-12: Original reports.zip contains 48 PRPT files; all match the migration manifest, API library and visible UI report links. No original archive report is missing. Role permissions remain applied; this is local administrator evidence, not deployed-environment acceptance.
- [x] CC-16: Generated all 48 local synthetic previews plus full-result CSV/PDF samples; 47 have data and Loans Pending Approval correctly has no matching records. Shared the downloadable evidence bundle with its inventory, parameters and preview index. Additional unnamed reports outside the original archive are not claimed.
- [x] CC-18: In-app GL preview, CSV and PDF use matching filters. Corrected source-leg selection and opening/running balances; all 98 configured ledgers reconcile to independent journal queries. Six-row tagged-rule fixture matches preview/export, rather than eight counterparty fragments. Office-scope and idempotent/custom-query-preserving migration checks pass.
- [ ] CC-13/14/15 remain open for final field review, pagination refinement and broader source reconciliation. Download success alone is not accounting acceptance.

Evidence: customer-complaints-20261215/report-inventory-evidence.json, report-library-ui-links.json, gl-report-reconciliation.json, report-presentation-20261215.json, gl-preview-reconciled.jpg and Bancro-local-report-samples-20261215.zip. Fourteen focused report tests pass. No application JAR/WAR, push or deployment.

Current register: **19/32 locally accepted, 13 open**. Open IDs: CC-01–05, CC-09–11, CC-13–15, CC-21, CC-22.


## CC-14 PDF presentation accepted locally — 15 December 2026

- [x] Regenerated and visually reviewed first-page contact sheets for all 48 reports, plus final-page checks on long reports. Text remains within page boundaries; body text is 9 pt, metadata 8 pt. Monetary precision and identifier leading zeros retained. Wide reports use numbered parts with repeated row references; ordinary multiline rows no longer split across pages.
- [x] Fifteen focused backend report/PDF tests pass, including multiline page-break regression. All 48 full-result CSV/PDF checks pass; 47 populated and one valid empty report. Refreshed the shared downloadable sample bundle.

Evidence: report-pagination-tests.log, report-audit-pagination-final.log, report-presentation-20261215.json and report-images in customer-complaints-20261215. CC-13 field/data labels and CC-15 broader source reconciliation are separate and remain open. No application JAR/WAR or publication.

Current register: **20/32 locally accepted, 12 open**. Open IDs: CC-01–05, CC-09–11, CC-13, CC-15, CC-21, CC-22.


## CC-02 existing-investment top-ups accepted locally — 15 December 2026

- [x] CC-02: Tested top-ups before and after upfront interest on synthetic investment 87. Principal increased on that same account; account count and maturity date stayed unchanged. Funding savings was debited once; upfront payout was net of WHT. Both event journals balance and request replays do not pay twice.
- [x] Corrected cumulative WHT rounding: projected total interest 12.20, total tax 1.22, prior withholding 1.11, remaining tax 0.11 and net maturity 1001.04. The UI agrees with independent calculations. Thirty targeted backend tests pass, including permissions, office scope, holds, reserves, funding ownership/currency, lifecycle and rounding.
- [x] In-app browser opened Top Up Principal, resolved the eligible funding account and displayed available funds. Confirm enabled for valid input; Cancel preserved the account. Actual financial submission and duplicate protection were validated through the local API.
- [ ] CC-01/03/04 remain open for prepaid-interest reductions and tenor adjustment; this closure does not claim those separate flows.

Evidence: customer-complaints-20261215/topup-after-upfront-evidence.json, topup-after-upfront-test-final.log, fd-tax-rounding-tests.log, fd-topup-wht-reconciled.png, fd-topup-popup-validated.png. Current fixed register: **21/32 locally accepted, 11 open**. Open IDs: CC-01, CC-03–05, CC-09–11, CC-13, CC-15, CC-21, CC-22. No push or deployment. Included allowance 93% remaining; paid-credit balance unchanged.


## CC-10/11 local acceptance — 15 December 2026

- [x] CC-10: Shared monetary input formatting applied to 117 controls; typing/paste/caret, precision, invalid-text preservation and numeric API values tested. Updated 87 monetary expressions in 45 templates and dashboard tooltip formatting. Identifiers, rates and counts retain their appropriate meanings. Existing full-result CSV/PDF precision checks remain valid; CSV numeric values remain machine-readable.
- [x] CC-11: Shared request errors identify the menu/action and human-readable field correction. Applied the same safe formatter to 42 inline forms/workspaces, including loans, investment actions, KYC, accounting, products, teller, payments and administration. Server traces are suppressed. Values remain available after rejection; uncertain shared-popup submissions block immediate duplicate retries.
- [x] 351 focused regression checks pass. Earlier failed runs exposed missing selector test dependencies, asynchronous validation timing and obsolete raw-message assertions; these are corrected, not excluded. Replaced two placeholder creation tests with actual calendar/error behavior tests. Local build 9f0724ced1170508 passed, application lint passed with existing deprecation warnings, all 643 HTML templates passed.
- [x] Actual local insufficient-funds API request was rejected with no balance/transaction changes. In-app amount formatting and correction guidance verified; saved corporate signature image decodes at 480x240 after reloading the current build. CC-05 remains open because the separately reported dev storage/access failure is still unattributed.

Evidence: customer-complaints-20261215/contextual-forms-regression-verified.log, contextual-forms-build.log, contextual-forms-lint.log, contextual-forms-html.log, inline-context-test-inventory.json, contextual-errors-*-rollout.json, amount-input-rollout.json, amount-input-additional-rollout.json, amount-display-rollout.json, withdrawal-error-evidence.json; screenshots amount-validation-guidance.png, amount-grouped-final.png, signature-reopened-current.jpg.

Current fixed register: **23/32 locally accepted, 9 open**. Original CC-01–30: **21 accepted, 9 open**. Open IDs: **CC-01, CC-03, CC-04, CC-05, CC-09, CC-13, CC-15, CC-21, CC-22**. Eight of the 17 open items at the start of this local batch are now accepted. No push, merge, deployment or executable application JAR/WAR. Included allowance 91% remaining; paid-credit balance unchanged at 785.3042935000.


## CC-21 eligible bank ledgers accepted locally — 15 December 2026

- [x] CC-21: Exact journal selector API returned all 95 eligible accounts, including three temporary synthetic bank ledgers. In-app search displayed all three together and selected the third correctly. No two-bank limit exists in the local eligible-GL flow. All three unposted fixtures were deleted afterwards.
- [x] Added expandable guidance explaining enabled/detail/manual-entry eligibility, rule restrictions, independent debit/credit choices and the difference between payment references and actual customer debits. Local build 1ef0b0e92edb1cce and 49 journal/account-selector tests passed.
- [ ] CC-22 remains open: multiple lines in a manual journal work, but the original claimed multiple-journal/accrual dependency is not reproduced. Guidance is not a claim that an unidentified workflow has been repaired.

Evidence: customer-complaints-20261215/bank-ledger-option-evidence.json (including cleanup), journal-help-build.log, journal-help-tests.log, bank-ledgers-searchable.jpg and journal-account-guidance.jpg. Local configured-account coverage only; remote chart-of-accounts configuration is not validated.

Current register: **24/32 locally accepted, 8 open**. Original CC-01–30: **22 accepted, 8 open**. Open IDs: **CC-01, CC-03, CC-04, CC-05, CC-09, CC-13, CC-15, CC-22**. Nine of this batch's original 17 items are accepted. No push, merge, deployment or executable application JAR/WAR.


## Current local follow-up — eight-item closeout

- [x] Removed Help from the sidebar and account menu; removed unused handlers. Local frontend build 7812801830f14983 passed. In-app settings/account-menu verification and screenshot: customer-complaints-20261215/help-menu-removed.jpg. This is an additional UI request, not another acceptance ID.
- [x] CC-15 subcheck: corrected Active Loan Summary per Branch to use active loans only, group by branch and currency, and enforce office scope without hard-coded root-office assumptions. Independent source-loan aggregation reconciles all five local branch rows. Guarded migration preserves customized queries and repeated application is a no-op. Focused report tests and resources compilation passed; no application JAR/WAR. Evidence: active-branch-summary-evidence.json and active-branch-report-tests.log.
- [ ] CC-15 remains open for the other report source reconciliations. Existing report-01 sample bundle must be refreshed after this correction.

Current register: **24/32 locally accepted; eight open: CC-01, CC-03, CC-04, CC-05, CC-09, CC-13, CC-15, CC-22.** Earlier dated counts below/above are historical checkpoints. All follow-up changes remain local. Included allowance 90% remaining; paid-credit balance unchanged at 785.3042935000.


## CC-10 typing regression corrected and revalidated

- [x] Actual savings withdrawal recheck reproduced an integration defect missed by the earlier plain-input tests: MatInput restored type=number after directive construction, clearing grouped values and dropping digits. Added a real form-field integration regression; it failed before the change.
- [x] Corrected initialization order and restored the model value after setting text entry mode. Numeric API values, required/min/precision validation and caret editing retained; redundant leading zeros removed. The shared fix applies to existing monetary controls, not account IDs.
- [x] 17 focused input/report checks pass; local frontend build 213afb56e9e69917 passes. In-app verification typed 9999999 one digit at a time: the focused input showed 9,999,999 before blur; fractional entry showed 9,999,999.25. Starting from the original zero also produced 9,999,999. Cancelled without financial submission.
- Evidence: amount-material-ui-evidence.json, amount-material-reproduction.log, amount-material-fix-tests-final.log and withdrawal-grouped-while-typing.jpg in customer-complaints-20261215. CC-10 is locally revalidated; deployed behavior is not claimed.

## Report field follow-up — still within CC-13/15

- [x] Restored 13 original schedule-context columns, including customer, loan account, external ID, disbursed principal/date, repayment count, nominal rate and period, interest basis, annual rate, officer, branch and currency. Original 16 columns/rows retained. Twenty-one live checks pass, including independent source agreement, office isolation and customized-query preservation.
- [x] Corrected GL presentation headings: journal entry ID is no longer labelled transaction type; GL code is no longer labelled report ID; running balance is clearly named. API/CSV aliases remain compatible. Sixteen backend report/PDF tests and nine frontend report tests pass.
- [x] Regenerated all 48 current report CSV/PDF/JSON samples: 48 passed; 47 populated and one valid empty result. Source reconciliation beyond the explicitly validated reports remains open.
- Evidence: loan-schedule-context-evidence.json, report-context-tests.log, report-context-ui-tests.log and report-context-export-audit.log.

Register remains 24/32 locally accepted; eight open: CC-01, CC-03, CC-04, CC-05, CC-09, CC-13, CC-15, CC-22. No push, merge, deployment or executable application JAR/WAR.

## Deferred UI phase requested 15 December 2026

User requested modern styling for the withdrawal screen and all similar forms, explicitly AFTER all current open issues are closed and tested. Reference: codex-clipboard-1ec8a347-37ea-4f34-b1b4-4e89a28a636d.png.

- [ ] First complete acceptance for the eight open IDs: CC-01, CC-03, CC-04, CC-05, CC-09, CC-13, CC-15, CC-22.
- [ ] Then inventory and modernize withdrawal and similar transaction/action forms using the approved Bancro design: consistent typography, card titles, icons, spacing, field grouping, responsive width and clear action footers; preserve validation, formatted amount entry and transaction behavior.
- [ ] Build and test locally, verify affected workflows and responsive layouts, and share before/after screenshots of local synthetic records. Tick only after validation.

This is a queued UI phase, not a new complaint ID or a completed fix. The existing register remains 24/32 locally accepted and eight open. No application changes, push or deployment for this request yet.

## CC-13 field coverage accepted locally — 15 December 2026

- [x] CC-13: Reconciled original layout fields for all 48 reports against current result columns and explicit section/filter mappings. Restored loan context, corrected GL meaning labels and retained compatible API/CSV aliases. The original Rescheduled Loans wrong-event caption is mapped to Rescheduled Date. PDF headers now retain selected dates and published filter values; private scope/authentication parameters are excluded.
- [x] Focused report/PDF tests and resources compilation pass. All 48 refreshed CSV/PDF export checks pass (47 populated; one valid empty report). Rebuilt the 144-file sample bundle with SHA-256 inventory. Trial Balance PDF visually reviewed with filter context and readable columns.
- [x] CC-15 subcheck: Balance Sheet, Income Statement and Trial Balance reconcile directly to 416 source journal rows across 18 office/date scenarios (272 checks). Currency separation and custom-query migration preservation validated. Balance Sheet current earnings now derives from income/expense postings rather than plugging a balance-sheet discrepancy.
- [ ] CC-15 remains open for remaining report source reconciliations. Financial report success does not establish all-report data acceptance.

Evidence: report-field-coverage-evidence.json, report-filters-tests.log, report-filters-export-audit.log, financial-report-balance-evidence.json, report-bundle-manifest.json and report-images/46-trial-balance.png under customer-complaints-20261215.

Current register: **25/32 locally accepted; seven open: CC-01, CC-03, CC-04, CC-05, CC-09, CC-15, CC-22.** Original CC-01–30: 23 accepted, seven open. Deferred transaction-form UI phase has not started. No push, merge, deployment or executable application JAR/WAR. Included allowance last checked at 89% remaining; paid-credit balance unchanged.

## CC-01/03 financial and UI acceptance — 15 December 2026

- [x] CC-01: Partial and combined liquidation on active synthetic investments retain the remaining principal and recover excess upfront interest with cumulative WHT adjustment. On investment 88, withdrawing 400 from 1,000 leaves 600 invested, recovers 3.68 interest, refunds 0.37 tax and credits 396.69 to linked savings. Preview does not post; missing/stale settlement acceptance is rejected; retries do not pay twice.
- [x] CC-03: Prospective rate reduction from 12% to 6% preserves interest earned before the effective date, reduces total entitlement to 3.42, recovers only the additional 2.76 interest and refunds 0.28 WHT. Customer debit is 2.48. Failed posting rolls back the rate schedule and event.
- [x] Native balances, interest/tax totals and balanced GL entries reconcile. Reversing synthetic investment 89 combined settlement reverses all six native legs, restores both accounts and original interest projection, and offsets all original journals; duplicate reversal is rejected.
- [x] Fixed grouped action-menu DOM recreation that lost focus/clicks. Actual in-app browser now opens both Liquidate Principal and Change Interest Rate. Searchable settlement account, server quote, recovery/refund display and Cancel verified; cancelled previews leave savings 63 at 94,428.02 and investment 88 at principal 600/rate 6%. UI final financial confirmation was not clicked; posting/reversal acceptance used the local API.
- [x] 86 backend regression tests passed before the final menu-availability correction; final command suite passes all 9 tests. Popup/transaction display suite passes 34 tests; menu/view suite passes 22 tests, including DOM identity and focus across change detection. Latest local UI build 3cf8e09d13b598cd succeeds. Initial final command test attempt was blocked by uncached JaCoCo; the assertions were subsequently run successfully offline without coverage instrumentation. No assertion was skipped.
- [x] CC-22 subcheck: Actual in-app manual journal posted two debit and two credit lines (3.00 per side) without accruals, then was reversed. Nine independent source-journal checks confirm balanced entries and zero net per GL after reversal.
- [ ] CC-22 remains open only for the reported, still unidentified multiple-journal selection/accrual dependency. The tested manual multi-line workflow is not proof of that different claim.

Evidence under customer-complaints-20261215: prepaid-adjustment-evidence.json, prepaid-reversal-evidence.json, fd-complete-regression.log, fd-menu-availability-tests-final.log, fd-menu-focus-tests.log, fd-transaction-display-tests.log, cc01-cc03-settlement-result.jpg, cc01-partial-settlement-preview.jpg, cc03-rate-settlement-preview.jpg, cc22-ui-journal-evidence.json and cc22-manual-journal-reversed.jpg.

Current register: **27/32 locally accepted; five open: CC-04, CC-05, CC-09, CC-15, CC-22.** Original CC-01–30: 25 accepted, five open. Remote Test/Production acceptance is not claimed. Deferred modern transaction-form UI phase remains queued after these items. All changes local; no push, merge, deployment or executable application JAR/WAR. Last measured included allowance 87% remaining; paid-credit balance unchanged.
## CC-22 clarified bulk journal approval — local implementation, validation incomplete

- User clarified CC-22: select several existing journals and approve/post them together. Earlier multi-line journal testing did not cover this requirement.
- [x] Added a dedicated Pending journal approvals route and Accounting entry; only pending CREATE_JOURNALENTRY requests are selectable. Sequential processing, audit confirmation, stop-on-failure and duplicate safeguards retained. All 23 focused UI tests pass; local build b2b90410040b37be succeeds.
- [x] Two synthetic journals queued with a separate least-privilege maker/checker; maker approval rejected, no ledger entries posted before approval, both visible to checker. Original configuration restored immediately.
- [ ] Final bulk posting, reconciliation and in-app screenshots remain unverified. Browser tool reported physical Escape stop; no further browser actions taken. Pending synthetic requests and temporary access cleaned up. This item is NOT closed.
- [x] CC-15 subcheck: all 29 local loan schedules reconcile against native schedules and transaction balances, including write-off, date and office-scope checks.
- [ ] Export audit detected schedule CSV headers using source-column names instead of aliases. Generic report extraction now preserves labels and reads cells by position; all 14 focused backend report tests pass. Runtime restart and full export revalidation remain pending. Last full audit: 47/48; do not treat the current sample pack as final.

Evidence: journal-bulk-approval-tests.log, journal-bulk-approval-build.log, journal-bulk-approval-evidence.json, loan-schedule-balance-evidence.json, report-column-alias-tests.log, report-schedule-export-audit.log under customer-complaints-20261215.

Register unchanged: 27/32 locally accepted; CC-04, CC-05, CC-09, CC-15 and CC-22 open. No push, merge, deployment or executable application JAR/WAR.

## Local export revalidation and journal browser handoff — 15 December 2026

- [x] Report column-alias correction loaded into isolated runtime 18090. All 48 full-result CSV/PDF checks now pass (47 populated, one valid empty result), including row counts, headers and PDF bounds. Rebuilt all 144 sample artifacts and SHA-256 inventory. Loan schedule first/last PDF pages visually inspected. Evidence: report-alias-export-audit.log, report-presentation-20261215.json, Bancro-local-report-samples-20261215.zip.
- [x] In-app browser displays both newly queued synthetic journal requests 5729/5730; neither has posted. Screenshot: journal-approval-pending.jpg. Original maker-checker settings already restored.
- [ ] CC-22 final approval remains pending: automatic approval review rejected the browser selection/review action as consequential financial posting and requires the user to perform final submission. Do not run the script finish mode to bypass this block. Temporary local maker/checker users/roles remain for this bounded test until completion/cleanup; identifiers are in journal-bulk-approval-evidence.json. Prior interrupted test was fully cleaned up.
- [ ] CC-15 remains open for remaining source-data reconciliation despite all exports passing.

Count unchanged: 27/32 accepted locally; five open (CC-04, CC-05, CC-09, CC-15, CC-22). Only in-app browser used, no native desktop control. All code local; no push/merge/deployment or application JAR/WAR. Included allowance 84% remaining; paid-credit balance unchanged at 785.3042935000.

## CC-09 loan/savings draft progress and UI review — 15 December 2026

- [x] Added owner-, office-, customer/group- and workflow-scoped loan/savings draft persistence. Incomplete forms, calendar dates, numeric values and last step are retained; saving creates no account or posting. Revision checks prevent stale overwrites/discards.
- [x] Fixed loan terms/charges resetting when form validity changes. Restores clear stale form values, keep current product restrictions, and retain current entries if product/custom-field/collateral validation fails.
- [x] Backend focused tests: 21 passed. Frontend draft, restoration and reset tests: 20 passed. Live API: 29 checks passed; synthetic drafts deleted; customer account inventory unchanged.
- [x] Local frontend build 7feb022393f1e72d passed. Savings application now uses the approved page/card layout, icon actions and numbered tabs; shared save/resume panel uses the same design tokens.
- [ ] In-app visual review/screenshots remain pending. Browser is still handed over for the final CC-22 journal approval; a return-control question is pending. No native desktop or alternate browser used.
- [ ] CC-09 remains open: this validates loan/savings draft subflows, not all multi-step workflows or completed-account submission cleanup. Fixed/recurring deposits, shares and other applicable forms still need coverage. Corporate onboarding remains covered separately by CC-08.

Evidence: application-drafts-backend-tests-final.log, application-drafts-integration-tests-final.log, application-drafts-live-evidence.json, application-drafts-ui-build.log in customer-complaints-20261215. Isolated API restarted from compiled classes (PID 911224, port 18090); no application JAR/WAR. Actual E:\Source repositories preserved; no push, merge or deployment.

Register unchanged: 27/32 locally accepted (25/30 original); five open: CC-04, CC-05, CC-09, CC-15, CC-22. Included allowance last checked at 83% remaining; paid-credit balance unchanged at 785.3042935000.

## CC-15 savings source reconciliation — 15 December 2026

- [x] Corrected six savings reports (18, 19, 40, 42, 44, 45). Legacy enum-based inner joins omitted withholding-tax type 18, debit/credit cases omitted fees/tax, and statement opening balances included outdated transaction classifications. Reports now use current core transaction classifications, include tax, exclude reversed entries from financial balances, and keep audit-report reversal flags.
- [x] Savings statements use one source transaction per row, aggregate note/charge descriptions without multiplying postings, and enforce office scope. Corrected the Savings Account Statement note join and permissive account left join. Opening/closing summary calculations use source movements.
- [x] 2,736 local checks passed across all 55 accounts with transactions, for full history and a single-day filter. Every row and debit/credit/running balance reconciled; current balances compared at each account's native currency precision (legacy synthetic source account 13 contains an 8.874 amount in a two-decimal currency). Source financial records remained unchanged.
- [x] Guarded migration preserves customized report SQL and is idempotent. Local Gradle processResources passed without application JAR/WAR. All 48 full-result CSV/PDF export audits pass again; 144 sample artifacts and SHA-256 bundle rebuilt.
- [x] Visually inspected synthetic account 89 statement PDF: withholding tax 0.99 is shown as debit; subsequent withdrawal leaves 1,000.00. Evidence image: cc15-savings-withholding-statement.png; downloadable file: cc15-savings-withholding-statement.pdf.
- [ ] CC-15 remains open for remaining report-family source reconciliation. This closes six report subchecks, not the entire acceptance item.

Evidence: savings-report-balance-evidence.json, savings-report-reconciliation.log, savings-report-export-audit.log, savings-report-resources.log, Bancro-local-report-samples-20261215.zip under customer-complaints-20261215. Changes are local only; no push, merge or deployment. Register unchanged: 27/32 accepted, with CC-04/05/09/15/22 open. In-app browser handoff and pending return-control question unchanged; no browser or desktop actions were taken during handoff.

## CC-22 closed locally after user submission — 15 December 2026

- [x] User confirmed completing the final approval. In-app review page shows request 5730 Processed with reviewer bancro; audit API confirms both 5729 and 5730 Processed with maker/checker separation.
- [x] Matched both command-source transaction IDs to exactly two GL entries each: 1.00 debit/credit and 2.00 debit/credit. Duplicate approval requests rejected without additional postings.
- [x] Reversed only these synthetic test journals; original GL balances restored. Temporary users/roles removed, private checker session deleted, original configuration retained. All eight final verification/cleanup checks pass.
- [x] Combined with the 23 automated batch-approval UI checks and prior pending-queue/permission checks, CC-22 is locally accepted. Submission was performed by the user, not the agent; no production approval is claimed.

Evidence: journal-user-approval-verification.log, journal-bulk-approval-evidence.json, cc22-user-approved-request.jpg in customer-complaints-20261215.
Current register: **28/32 locally accepted; four open: CC-04, CC-05, CC-09, CC-15.** Original CC-01–30: **26 accepted, four open**. Browser control returned by user. All changes remain local, with no push/merge/deployment or application JAR/WAR.

## CC-09 application drafts and CC-15 source checks — 15 December 2026

- [x] Extended owner/office/context-scoped saved applications to fixed deposits, recurring deposits and shares, alongside loans/savings. Live API passes 68 checks across five workflows; test drafts removed and account inventory unchanged.
- [x] In-app browser save/reload/resume passed for loan, fixed-deposit and share applications, retaining values and selected step. Shared styling, translated labels and Previous navigation corrected. Screenshot: cc09-share-application-updated.jpg; earlier restoration evidence: cc09-loan-draft-restored.jpg and cc09-fixed-deposit-draft-restored.jpg.
- [x] Successful account submission now removes only the submitted draft revision. Cleanup conflicts preserve newer work; retry only cleans up and cannot resubmit the account. Busy guards prevent overlapping save/submit. Focused runs: 39 draft/completion tests, 41 submission/preview tests, and final 30 draft/label tests passed (overlapping suites, not additive). Local build 962a7a984f0dd55d passed.
- [ ] CC-09 remains open for the remaining multistep workflow coverage and final accepted-submission integration. These checks do not establish application-wide draft coverage.
- [x] Reconciled 16 loan report families against native loan and arrears records: 1,716 checks across 50 scenarios, including filtered product/date results and all four risk measures.
- [x] Fixed portfolio-risk denominator in reports 03/05/07/37/38: outstanding penalties now contribute to exposure; absent arrears produce zero rather than a null percentage. Guarded migration 0210 preserves customized queries and is idempotent.
- [x] Fixed report 34, Loans Pending Approval: All products used -10 instead of the configured -1 and concealed pending loans. Source reconciliation now passes. Guarded migration 0211.
- [x] Fixed report 14 expected cash flow to subtract completed payments on partially settled installments. Reports 14/23/24 reconcile to source schedules: 356 checks over full-history and single-day filters. Guarded migration 0212.
- [ ] CC-15 remains open for other report families and refreshed final sample/export bundle after these changes. Previous 47-populated/one-empty claim is superseded: the formerly empty pending-loan report had a filter defect.
- [ ] CC-04 policy clarified by user: shortening uses the configured product premature-closure penalty. Implementation and financial reconciliation remain pending.
- [ ] CC-05 local signature checks pass; reported dev-specific storage failure remains unverified.

Register remains **28/32 locally accepted (26/30 original)**; four open: CC-04, CC-05, CC-09, CC-15. All changes local; no push, merge, deployment or executable application JAR/WAR. Actual E:\Source repositories preserved. Included allowance last measured 80% remaining; paid-credit balance unchanged at 785.3042935000.

Evidence: application-drafts-live-evidence.json, application-drafts-completion-tests.log, application-drafts-submission-tests.log, application-drafts-label-tests.log, application-drafts-final-build.log, loan-family-source-evidence.json, loan-family-source-tests.log, cashflow-report-source-evidence.json, cashflow-report-source-tests.log under customer-complaints-20261215.

## CC-04 term amendment implementation and reconciled local posting — 15 December 2026

- [x] Added Change Maturity for eligible active fixed deposits. The accepted rule applies the configured product penalty when shortening, selects the booked chart band (including native customer incentives), validates product term limits and previews the full revised term before saving.
- [x] Reconciles previously paid upfront interest and cumulative WHT; preserves dated principal movements; stale reviews and failed accounting leave the original term intact. Idempotent replay cannot settle twice. Audit retains old/new maturity, rate, penalty basis and reviewed entitlement.
- [x] Final focused backend run: 63 tests pass. Frontend dialog/view run: 53 tests pass. Local UI build 1909d775b7161466 passes; migrations 0210–0213 loaded from compiled classes without application JAR/WAR.
- [x] Synthetic account 90: shorten 30 to 20 days, 12% booked rate less 2 percentage-point penalty gives 10%, interest 5.48. Recover 4.38 upfront interest, refund 0.44 WHT, debit linked savings 3.94. Exactly three balanced GL entries; principal remains 1,000.00. Repeated request returns the same event without another movement.
- [x] In-app UI shows amended maturity/rate, searchable settlement account, further shortening preview and event audit. Journal BFD-37 visually matches source evidence. Preview was cancelled; no financial confirmation was clicked in the browser.
- [ ] CC-04 remains open for extension/lifecycle completion checks. CC-05 still needs authenticated dev verification; the previously shared Vercel site is logged out. CC-09 broader draft coverage and CC-15 remaining source reconciliations remain open.

Evidence: term-change-live-evidence.json, term-change-live-final.log, term-change-native-rate-tests.log, term-change-ui-tests.log, cc04-term-settlement-preview.jpg, cc04-balanced-term-journal.jpg in customer-complaints-20261215.
Register unchanged: 28/32 locally accepted (26/30 original); four open CC-04/05/09/15. No push, merge, deployment or application JAR/WAR. Actual E:\Source repositories preserved. Included allowance 76% remaining; paid-credit balance unchanged at 785.3042935000.

## CC-04 locally accepted — 15 December 2026

- [x] CC-04: Both shortening and extension validated. Synthetic account 91 extended from 30 to 45 days at the booked 12% rate without penalty: projected interest 14.79, WHT 1.48, unchanged principal 1,000.00, no immediate customer settlement. Native calculateInterest retained the revised maturity/projection; replay was idempotent. All eight extension checks pass.
- [x] Native maturity integration receives the revised principal/interest and rejects unresolved postings before applying maturity values. Final command suite passes all 18 tests. Initial new test expected the wrong exception class; corrected to the actual structured validation exception and reran successfully. Existing 63-test regression and 53-test UI runs remain applicable; counts overlap and are not additive.
- [x] Together with the reconciled upfront recovery, WHT adjustment and browser review recorded above, CC-04 is accepted locally. Future-date end-of-day processing was tested through the native maturity integration boundary, not by advancing the shared business date.
- [x] CC-09 subfix: queued group loan/savings submissions now navigate to their group after draft cleanup. Nine focused draft integration checks pass. Wider draft acceptance remains open.

Evidence: term-extension-live-evidence.json, term-extension-live.log, term-maturity-integration-tests-final.log, draft-group-navigation-tests.log and previously listed CC-04 evidence under customer-complaints-20261215.
Register: **29/32 locally accepted; three open CC-05, CC-09, CC-15. Original CC-01–30: 27 accepted, three open.** All changes remain local. No push, merge, deployment or executable application JAR/WAR.


## CC-15 locally accepted — final source reconciliation and exports, 15 December 2026

- [x] Reconciled all 48 original report families. Final runs include 1,716 loan checks; 2,870 savings checks across 57 accounts; 278 financial-report checks against 478 source journals; 902 teller/loan-statement/running-balance checks; and 614 checks across the remaining 12 families. Earlier source evidence covers GL, receipts, schedules, branch summaries and cash flow.
- [x] Corrected transaction classifications, reversal exclusions, configured payment types, duplicated note joins, currency-separated running balances, backdated as-of balance selection, actual disbursement tranches and one-time daily fee allocation, initial staff assignments and group identities. Guarded migrations 0214–0217 preserve custom report SQL and are recorded by the isolated runtime.
- [x] In-app review exposed a legacy cid caption that showed center IDs as customer IDs. Collection/disbursal now expose Center ID and actual Customer ID separately; source checks and refreshed exports pass. Corrected loan-statement/collection interest and accrual captions.
- [x] All 48 CSV/PDF exports pass full-result row-count and page-bound checks; all 48 contain synthetic test rows. Original layout-field coverage passes with explicit corrected-caption mappings. Rebuilt 144 CSV/PDF/JSON artifacts and SHA-256 inventory. Visually reviewed all 12 contact sheets plus the changed report pages.
- [x] In-app report preview shows correct identifiers; paging shows 25 + 1 of 26 rows; browser CSV download contains all 26. Screenshot: cc15-corrected-disbursal-preview.jpg. Focused PDF/alias test run: 14 passed. Local frontend build 42cf8fa8339bc1e6 includes the tested group-draft navigation fix. No executable application JAR/WAR.
- [ ] CC-05: signatures pass locally; authenticated dev reproduction still pending. Previously supplied Vercel site is logged out.
- [ ] CC-09: five account-creation draft workflows pass scoped API/form tests; broader account-edit, product and GLIM/GSIM coverage plus accepted-submission integration remain open. No claim of application-wide saved drafts.

Register: **30/32 locally accepted (28/30 original); two open: CC-05 and CC-09.** Deferred transaction-form styling follows complaint closure. Local acceptance does not imply deployed acceptance. No push, merge or deployment; actual E:\Source repositories preserved.

Evidence: cc15-final-acceptance.json, final-report-export-audit.log, final-report-identifier-export-audit.log, report-final-resources-tests.log, final-report-field-coverage.log, Bancro-local-report-samples-20261215.zip and source evidence files under customer-complaints-20261215. The initial export request occurred before startup completed; a savings rerun was interrupted by that restart. Both were rerun to completion before acceptance.

## Remaining local work resumed — 15 December 2026

- [x] CC-09 subcheck: added existing-account draft scope for loans, savings, fixed deposits, recurring deposits and shares. Requires the matching UPDATE permission, owner isolation and office access; savings types are checked separately. Share accounts use client ownership. Fifteen focused backend tests pass (account-edit-draft-scope-tests.log).
- [ ] Account-edit UI adapters, product drafts, GLIM/GSIM drafts and accepted-submission validation still pending. The new account scope is not yet exposed through edit screens or loaded into the running backend.
- [ ] Modern transaction-form styling remains pending after draft completion.
- [ ] CC-05 dev signature verification deferred by user. Browser control returned for local checks; no remote sign-in performed.

Counts unchanged: 30/32 locally accepted, 28/30 original. Changes local only; no push/merge/deploy or application JAR/WAR. Actual E:\Source repositories preserved.

## Account-edit draft support and savings transaction layout — 15 December 2026

- [x] Added scoped save/resume panels to existing loan, savings, fixed-deposit, recurring-deposit and share application edit screens. Resume refreshes account/product data and rejects applications no longer pending; invalid products/access leave current entries intact. Successful submissions clean up only the submitted draft revision; duplicate submit clicks are blocked.
- [x] Final combined draft/transaction frontend regression: 50 tests passed. Earlier 32-test run is a subset, not additive. Backend account-edit permission suite: 15 tests passed, as recorded above. Final local frontend build 71af82f387c24483 passed; git diff whitespace check passed.
- [x] Running API: 47 live edit-draft checks across loans, savings, fixed deposits and recurring deposits. Saved values/steps, revision conflicts, wrong-type and context isolation, cleanup and unchanged source accounts verified. Share edit is covered by unit tests; there was no existing local share account for the live API check.
- [x] In-app browser: pending synthetic loan 1 saved an external reference on step 2; reload/resume restored the exact reference and Terms step. Temporary draft discarded and zero saved drafts confirmed. No loan update submitted. Evidence: loan-edit-draft-restored.jpg.
- [x] Savings withdrawal/deposit form modernised with wider responsive layout, currency indicator, grouped payment references and clear action labels. Required positive amount/payment type, duplicate-submit guard, contextual errors and preserved entries tested. In-app withdrawal preview confirms 9,999,999 input formatting and optional reference toggle; no withdrawal submitted. Evidence: updated-withdrawal-form.jpg.
- [ ] CC-09 remains open for product create/edit and GLIM/GSIM saved-progress coverage, plus final accepted-submission integration. Account edit live/visual coverage above must not be read as full workflow acceptance.
- [ ] Deferred styling remains open for other transaction-action forms; withdrawal/deposit completion does not establish app-wide visual completion.
- [ ] CC-05 dev-specific signature verification remains deferred by the user; local signature evidence remains passing.

Register unchanged: **30/32 locally accepted, 28/30 original; CC-05 and CC-09 open.** This batch is not a claim that every remaining task is closed. All changes remain in isolated workspace checkouts; no push, merge, deployment, application JAR/WAR or changes to the actual E:\Source repositories in this segment.

Evidence: final-draft-transaction-regression.log, edit-drafts-form-final-build.log, account-edit-drafts-live-evidence.json, loan-edit-draft-restored.jpg and updated-withdrawal-form.jpg under customer-complaints-20261215. Included allowance last measured 72% remaining; paid-credit balance unchanged at 785.3042935000.


### Withdrawal/deposit screen refinement — 15 December 2026
- [x] Reworked the shared transaction screen with full-width layout, compact field spacing, consistent section headings and flat icon buttons.
- [x] Added a live review summary for entered amount, transaction date and selected payment type; numeric precision is retained.
- [x] Local Angular build passed (b5429e3d63bc620d); four transaction submission regression tests passed (duplicate prevention, numeric/date preservation, validation and optional fields).
- [x] Verified withdrawal form in the in-app browser: 1,250.50 formatting, payment selection updating summary, optional references opening/closing. No transaction submitted.
- Evidence: E:/ChatGPT/Codex/customer-complaints-20261215/withdrawal-form-refined.jpg; withdrawal-refinement-build.log; withdrawal-refinement-tests.log.
- Local only. No push/deployment. This UI refinement does not close CC-09 or the deferred dev CC-05 check; existing product/GLIM/GSIM draft and remaining transaction-form work remains open.

## CC-09 and remaining transaction styling — locally accepted, 15 December 2026

- [x] Product create/edit drafts for loans, savings, fixed deposits, recurring deposits and shares: owner-scoped persistence, partial fields, dates, charges, accounting mappings and nested rate charts; current permissions/product existence rechecked before restoring.
- [x] GLIM/GSIM drafts restore active selected members, member principal/purpose, charges and saved step. Submission includes every selected member, one parent correlation key within the core DECIMAL(10) limit, correct optional date formatting, numeric principal totals, active-member revalidation and duplicate-click guards.
- [x] Submission integration: product create and edit completed in the in-app browser with restored values; submitted drafts were removed. Real local API integration created two pending GSIM and two pending GLIM applications. All four were verified pending and deleted; temporary groups and empty monitoring containers removed. No activation, disbursement or financial movement. Browser financial confirmation was not performed.
- [x] Failure handling retains drafts; malformed/failed loan batch responses cannot report success. Draft-cleanup retries cannot repost accepted applications; stale revisions cannot delete newer work.
- [x] Final frontend regression: 56 tests passed. Backend draft permission/scope suite: 18 tests passed. Live draft API: 88 checks across 12 scopes passed. Browser GLIM/GSIM reload/resume and product create/edit verified. Initial test script used the wrong member-account response key; corrected and rerun successfully with full cleanup. First API test was blocked by automatic review; user explicitly approved the corrected full-cleanup test before execution.
- [x] Shared modern transaction styling applied to 54 remaining loan, savings, fixed/recurring-deposit and share action templates; six already-modern forms retained. Consistent headings, icons, flat actions, responsive field groups and full parent width. Angular build validates all templates; representative savings, loan and fixed-deposit screens visually reviewed. Narrow loan form at 700px has no horizontal overflow. This is not a claim that every financial action was executed.
- [ ] CC-05 remains deferred: signature viewing passes locally; authenticated dev-specific reproduction is still required. No deployed-environment acceptance inferred.

Register: **31/32 locally accepted; one deferred item CC-05. Original CC-01–30: 29 accepted, one deferred.** User subsequently authorized merging validated changes; publication receipt will record the exact branches and commits. No executable application JAR/WAR built.

Evidence under `customer-complaints-20261215`: remaining-workflow-tests-final.log, remaining-drafts-backend-tests.log, remaining-draft-live-evidence.json, product-group-ui-completion-evidence.json, group-final-submission-evidence.json, remaining-workflow-build-final.log, transaction-style-inventory.json. Screenshots: cc09-product-submission-accepted.jpg, cc09-product-edit-restored.jpg, cc09-glim-members-restored.jpg, cc09-gsim-members-restored.jpg, modern-savings-interest-action.jpg, modern-loan-action.jpg, modern-loan-action-narrow.jpg, modern-deposit-charge-action.jpg.

### Final pre-merge validation — 15 December 2026
- [x] 402 frontend tests passed.
- [x] 68 backend tests passed without building an application JAR/WAR.
- [x] 88 live draft checks and four pending GLIM/GSIM submissions passed; disposable group and applications removed.
- [x] Product create/edit submission and draft cleanup verified locally.
- [x] Transaction-action theme applied to 54 remaining templates; representative desktop and narrow layouts inspected.
- [ ] CC-05 dev-specific signature verification remains deferred by the user.
