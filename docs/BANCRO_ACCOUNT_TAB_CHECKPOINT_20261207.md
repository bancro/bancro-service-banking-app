# Account-tab regression checkpoint — 7 December 2026

- [x] Repaired eleven parent-route fixtures with real populated and empty account-tab rendering. Tests cover fixed/recurring deposit transactions and rate charts, share transactions/charges/dividends, loan rates/delinquency/original schedule/account details. Twenty-nine focused tests pass without replacing templates or suppressing schema errors.
- [x] Fixed share transaction received/returned amount: `transaction.amoun | formatNumbert` now uses the actual API `amount` and registered `formatNumber` pipe. Nonzero and zero formatting covered. Existing local synthetic share account 1/client 1090 displays NGN 10.00; screenshot 362. No account transaction or approval executed.
- [x] Production frontend build and app/spec/HTML checks pass. Full regression: 1,987 passing / 221 failing out of 2,208 tests (previous 1,923 / 233). Full suite remains open.
- [ ] Browser review exposed pre-existing untranslated `labels.*` text, legacy share-account header and horizontal overflow. These broader share-page visual gaps are recorded, not marked closed by this amount correction; current user scope remains administration forms and workflow/regression checks.
- [ ] Remaining administration forms and independent workflow/permission checks remain open. Publication hold continues; no executable JAR/WAR built.
