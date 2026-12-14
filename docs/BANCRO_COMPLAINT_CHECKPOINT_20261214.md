# Customer complaint checkpoint — 14 December 2026

Local acceptance: **10/31 closed, 21 open**. This checkpoint does not claim Test or Production acceptance. Deployment confirmation belongs to the user. Synthetic local ledger mappings are not production configuration.

- [x] CC-05/06/07: company and promoter signatures, photos and documents persist and reopen; downloaded documents match uploaded bytes. Customer navigation cancels stale reads.
- [x] CC-23: evidenced-withholding journal maps WHT receivable and balances; duplicate request returns the original result.
- [x] CC-24: WHT payable calculation/posting and effective-dated replacement of used mappings preserve historical journals. Boundary-date, mapping-parent and nullable-ID corrections included.
- [x] CC-25: accrual calculations, balanced postings, business-date validation, duplicate protection and restricted-user rejection.
- [x] CC-26: provisioning calculation, restricted-maker submission and independent approval, balanced reversal/new journals and duplicate protection. The existing CHECKER_SUPER_USER bypass remains; mandatory dual control for that role is not claimed.
- [x] CC-27/28: generated loan identification; loan summary and booking preview show rate, period, basis and calculated interest/repayment totals.
- [x] CC-29: disbursement and repayment use the same eligible linked savings account; actual debit, loan transactions, currency/access checks, balanced accounting and duplicate/failure handling validated.
- [ ] CC-01/02/03/04: complete active fixed-deposit partial liquidation, existing-account top-up, rate changes and tenor/upfront-interest adjustment acceptance.
- [ ] CC-08/09: persistent onboarding and other multi-step drafts.
- [ ] CC-10/11: app-wide amount formatting and contextual errors.
- [ ] CC-12/13/14/15/16: named disputed-report inventory, fields, formatting, source reconciliation and preview/export evidence.
- [ ] CC-17/18/19/20/21/22: complete GL selector coverage, GL preview, multiple rule selections, independent debit/credit eligibility, bank-list and multiple-journal workflows. Selected searchable GL controls and same-account rule checks pass; these do not close the full items.
- [ ] CC-30: searchable fund-transfer accounts and broader funded-payment/maker-checker/failure integration.
- [ ] CC-31: searchable permitted-system-account selector for journal payment details; this metadata field must not itself debit an account.

Validation evidence is retained in the local `customer-complaints-20261214` evidence directory. Release regression: 22 backend tests; 190 combined frontend tests followed by 82 affected tests after approval-response corrections. Production frontend build and lint are release gates. No executable application JAR/WAR is built.

Approval responses with `rollbackTransaction: true` remain pending even when a `resourceId` is returned. Repayment, provisioning and loan approval must not claim completion or navigate to a rolled-back resource. Repeated submission remains blocked.

Earlier administration, final joint-onboarding UI, broader regression/security, originator permission and additional lending acceptance remain separate backlog items. SMS and surveys remain deferred.
