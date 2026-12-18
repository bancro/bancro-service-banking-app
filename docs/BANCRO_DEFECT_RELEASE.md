# Validated defect release

Targets: backend `bancro`, frontend `development`. This is a focused defect release, not the separate Cowry/digital-banking upgrade.

- [x] D02: fixed-deposit product WHT defaults, retained tax settings and funding-account preview.
- [x] D03: readable loan repayment-strategy preview.
- [x] D04: password-policy wording, recurring-deposit available balance and search routing/counts.
- [x] D05: hold/release separation, release action and transaction ledger balances independent of held funds.
- [x] D06: settlement references/descriptions, existing coordinated-reversal protection and corrected transfer-detail navigation.
- [x] D07: client-transfer Undo/Reject request and feedback.
- [x] D08: loan closure/recovery feedback, retained input on errors and clear closure-date correction.
- [x] D09: cancel-sale permission, latest transfer history and cancellation feedback.
- [x] D10: separate rate/tenor history reasons and accurate no-posting-required outcomes.
- [ ] D01: existing online signatures still require post-deployment verification. Local upload/read, provider routing and missing-folder startup checks pass; a new folder does not restore missing files.

## Validation

- Exact backend release: 68 focused tests passed, including storage, available balances, fixed-deposit commands/display and native reversal safety.
- Exact frontend release: 92 focused browser tests passed.
- Frontend production/offline-validation build passed, hash `a7ac3355073a762a`; offline validation disables only remote font inlining.
- Local synthetic browser/API evidence covers funding preview, WHT retention, holds/releases, reconciled liquidation, guarantor recovery, closure, sale cancellation and event history. Disposable fixture databases were removed.
- No executable application JAR/WAR was built. No online customer or financial records were changed during validation.

## Configuration and follow-up

Existing branch URLs, deployment workflows and environment defaults are preserved. Optional provider/Azure settings are documented in BANCRO_DOCUMENT_STORAGE.md. Filesystem remains the legacy default; automatic creation checks permissions but does not change permissions, migrate files or provision persistent volumes.

Publication is not deployment acceptance. Verify the running versions and existing individual/corporate signatures after deployment. The separately observed failed online upfront-interest event requires its linked-account-control GL mapping to be checked before any retry.
