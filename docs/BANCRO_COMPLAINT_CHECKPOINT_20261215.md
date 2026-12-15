# Validated complaint fixes — 15 December 2026

This batch publishes previously validated local fixes. It does not certify Test/Production behavior or close all customer complaints.

- [x] Corporate onboarding draft save/resume, continued KYC sections and separate maker/checker lifecycle.
- [x] Tagged accounting rule validation independently handles debit and credit legs.
- [x] Journal account-reference picker searches permitted account types with backend paging; a reference does not initiate a debit.
- [x] Pending Groups/Centers remain listed and searchable, with accurate counts and readable status. Center creation and group profiles use the agreed layout.
- [x] Fixed-deposit projected WHT respects currency decimal precision. Transaction amounts use grouped currency precision.
- [x] Local validation: combined frontend regression suite 84/84; backend onboarding, tag-rule, account-reference and deposit-display regressions; desktop/mobile UI evidence and synthetic financial reconciliation.

## Still open: 19 acceptance items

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
