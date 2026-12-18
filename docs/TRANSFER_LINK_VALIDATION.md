# Transfer destination links - local follow-up

- [x] Resolve deposit subtype from the destination customer account list; do not assume ordinary savings.
- [x] Preserve direct loan routes and support current accounts.
- [x] Hide unsafe account links when lookup fails, the account is absent or its subtype is unknown.
- [x] Cancel stale lookups on navigation and unsubscribe on destruction.
- [x] ChromeHeadless: 11 tests passed in view-account-transfer.component.spec.ts.
- [x] Production/offline-validation build passed: d0102a8b6150f9ed.
- [x] git diff --check passed.
- [x] In-app browser followed persisted savings and fixed-deposit transfer links on the isolated synthetic backend. Evidence: ../../online-defect-review/screenshots/transfer-destination-fixed-deposit.jpg.

No existing or remote financial records, backend configuration or remote branches were changed. Browser validation used synthetic records in disposable cloned databases, which were subsequently removed. Publication is tracked in the release workspace OUTSTANDING.md. Test and build logs are in the release workspace as transfer-links-tests.log and transfer-links-build.log.
