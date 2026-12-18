# Accrual & Provisioning Request Forms — 7 December 2026

- [x] Native full-width editors, shared card headings, outline icons and accessible review popups replace legacy Material inputs.
- [x] Business-date validation, runtime permissions, optional journal-creation choice and permission recheck after review are covered. Duplicate submissions are blocked; uncertain network/server outcomes retain the draft and block repeat execution.
- [x] Production build, app/spec lint, HTML/style checks and 32 focused tests pass. Corrected the provisioning permission to the backend CREATE_PROVISIONENTRIES code and tested the explicit permission. Final icon/checkbox styling rechecked.
- [x] Browser verified accrual future-date rejection, review/Keep editing/Cancel, provision journal-choice Yes/No, and 390 px layout without document overflow. Screenshots 278–283 saved.
- [x] Read-only API confirms zero provisioning records and 151 unchanged journal rows. No accrual, provisioning or financial command executed.
- [ ] Actual operation execution, maker-checker/role acceptance, provisioning list/details/journals and opening-balance migration remain separate open work.

Evidence: logs/accounting-date-actions-results.json, accounting-date-actions-recheck-results.json, date-actions-readback.json; screenshots 278–283. Isolated source only; publication held. No executable application JAR/WAR.
