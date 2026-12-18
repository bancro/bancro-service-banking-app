# Standing-instruction history checkpoint — 7 December 2026

- [x] Native optional filters, shared headings/icons/table, responsive layout and backend pagination replace the legacy history form. End dates include the chosen day by converting to the API exclusive upper bound.
- [x] Client-ID precedence, source-type reset, invalid IDs/dates/options, stale results, duplicate reads, timeouts, permission revocation and malformed responses covered. Thirty-eight focused tests pass, including actual populated-row rendering and opening/closing the real execution-details dialog.
- [x] Fifteen read-only local API checks pass. Empty local history independently confirmed in SQL; paging, optional filters and unauthenticated denial checked without creating or executing a standing instruction.
- [x] Browser search/reset, negative-ID/reversed-date blocking and source-account reset verified. At 390 px, document width is 390 px. Images 363 desktop and 364 mobile; desktop captured before final field-height alignment.
- [x] Production frontend build, app/spec/HTML/style checks pass. No application JAR/WAR built. Local workspace only, publication hold remains.
- [ ] Populated live execution history is unavailable in the local database; populated rendering/dialog checks use synthetic unit fixtures. Actual execution and independent approval are not claimed complete.
- [ ] Remaining administration forms and broader regression/workflow checks remain open. Last full frontend result: 1,987 pass / 221 fail; last backend result: 1,046 pass.
