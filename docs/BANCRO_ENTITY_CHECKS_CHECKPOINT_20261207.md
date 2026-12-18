# Entity checks and routed custom-data checkpoint — 7 December 2026

- [x] Entity-check directory and creation form use native controls, consistent tables, icons, responsive layout and review/removal popups. Search, sort, pagination, empty states and loading/error states covered.
- [x] Fixed positional entity mapping: the API includes staff and other entities between supported entries. Labels now use stable identifiers. Changing entity clears status, table and product; cross-entity selections are rejected. Optional all-product scope is supported explicitly.
- [x] Permission, review integrity, duplicate submission, system-defined removal, timeout/uncertain-result and pending-approval guards covered. Forty-three focused entity/shell tests pass.
- [x] Seventeen real local API/readback/cleanup checks pass, including unsupported combinations, duplicate requirements and unauthenticated reads. Browser review, Keep editing, entity reset, Discard and removal Cancel verified. Mobile document width equals viewport width at 390 px. Images 354–356.
- [x] Owned requirement and empty evidence table removed; original requirement directory and data-table registry restored exactly. No customer/account status transition was executed.
- [x] Repaired fourteen routed custom-data fixtures and fixed empty-schema crashes / first-column-only multi-row detection. Forty-two regression tests use the actual single-row and multi-row renderers and verify rendered values, inherited identifiers, reordered id columns and empty schemas. Global test setup unchanged.
- [x] Production frontend build and app/spec/HTML/style checks pass for this checkpoint.
- [ ] Full frontend regression must be rerun after this batch. Most recent full result before this batch: 1,797 pass / 250 fail. Remaining administration forms and independent workflow execution remain open.

Evidence: logs/entity-and-datatable-final-results.json, entity-check-api-checks.json, datatable-route-regressions.log. Local workspace only; publication hold remains. No application JAR/WAR built.
