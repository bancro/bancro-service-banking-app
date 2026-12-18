# Bulk loan reassignment UI checkpoint — 7 December 2026

- [x] Native office/officer/date fields, shared cards/table/icons, searchable paged account list and review popup replace the legacy form. Date defaults to business date, not workstation date.
- [x] Fixed stale selections after office/source-officer changes and group checkboxes that previously never added loans. Client/group loans are deduplicated; selection survives filtering and excludes IDs outside the current account list.
- [x] Forty-six focused tests pass: real group-checkbox and popup rendering, Keep editing, exact reviewed request, distinct destination, invalid dates, permissions, delayed response races, duplicate submission and uncertain outcomes. A command ID is not presented as proof of completed assignment.
- [x] Eleven local API checks pass: office/loan ownership verified against SQL, populated/other-office templates, unauthorized reads and backend empty-selection rejection. Every original loan-officer assignment remains unchanged.
- [x] Browser review/Keep editing, search, future-date blocking and office reset verified. Mobile document width equals 390 px viewport. Images 365 review, 366 accounts, 367 mobile. Production build and app/spec/HTML/styles pass.
- [ ] Successful reassignment and independent maker-checker approval remain unverified. No successful assignment or financial transaction was submitted during this checkpoint.
- [ ] Other administration forms and broader regression checks remain open. Changes remain local; no source-repository copy, commit, merge, push or application JAR/WAR.
