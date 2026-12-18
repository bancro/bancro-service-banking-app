# Investor administration and backend regression checkpoint — 7 December 2026

- [x] Investor transfers use native reference/date filters, backend pagination, shared headings/icons/table, detail and cancellation popups. Fixed ignored settlement filters by mapping them to the API submittedFromDate/submittedToDate fields, which filter settlementDate. Effective bounds describe actual start/end semantics. Future settlement dates remain searchable.
- [x] Forty-six focused UI/shell tests pass, including populated detail rendering with zero balances, real popup dismissal, stale filters, invalid dates, page bounds, permissions, changed reviewed records, duplicate prevention and uncertain cancellation outcomes.
- [x] Thirteen read-only local API checks pass. Empty baseline independently confirmed with SQL; supported filters/paging and malformed-date/unauthenticated rejection verified. No transfer created or cancelled.
- [x] Browser search/reset and reversed-date blocking pass; mobile document width is 390 px. Images 371–372 show the first layout and 373 the final desktop spacing. Production build and app/spec/HTML/style checks pass.
- [x] Full backend regression after ad-hoc corrections: 1,054 tests passed, zero failures/errors/skips. Application packaging disabled.
- [ ] Populated live investor transfers, cancellation execution and independent approval remain unverified. Current local permission catalog contains no ASSET_OWNER permission rows; ALL_FUNCTIONS is present, but dedicated cancellation-role configuration is not validated. No permission grants were changed.
- [ ] Remaining cashier/teller, SMS and other administration review, full frontend regression and independent workflow checks remain open. Last full frontend result remains 2,062 passing / 220 failing until rerun.

All edits remain isolated locally. No source-repository copy, commit, merge or push.
