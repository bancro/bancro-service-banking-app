# Customer-access queue volume acceptance — 6 December 2026

- [x] Queue scans use descending keyset batches of at most 250 audit rows, preserving the existing checker permission and office restrictions.
- [x] Customer classification uses one scalar ID query per batch; full user entities are not loaded and one query per task is avoided. Only the requested response page is retained.
- [x] Approval/rejection locates the requested audit ID rather than loading the entire inbox, then uses the existing command handler and independent-review guard.
- [x] Eight backend tests pass, including a 1,001-request batch-boundary case, search-before-paging, duplicate handling, secret redaction, bulk lookup and targeted decisions.
- [x] Eighteen actual local checks pass using 1,212 synthetic requests: 1,201 customer matches, excluded staff/invalid JSON, first/adjacent/last pages, filtered totals, out-of-range offset, limited checker action, 200-request branch scope, forbidden decisions, independent rejection and stale rejection.
- [x] First 25-row API response over 1,201 matches completed in 0.31 seconds in this local run. This is local evidence, not a production latency guarantee.
- [x] Browser search, second page, popup Review and Cancel passed. Screenshots: 230-customer-access-large-queue.jpg and 231-customer-access-queue-review.jpg.
- [x] All 1,212 owned request rows and temporary reviewer/role were removed. Existing customer access was unchanged. No customer request was approved during volume acceptance.

Evidence: logs/customer-queue-volume-results.json, customer-access-tasks-backend-results.json. The first runtime attempt preceded backend readiness; its inserted rows were cleaned, then the complete test passed after startup.

Exact search totals still require scanning the permission-scoped pending inbox. The scan now has bounded command/projection memory and bulk identity classification; this is not a constant-time SQL COUNT/search implementation. Exhaustive concurrent production-scale behavior remains outside this local acceptance.

Publication is held: no E:/Source updates, commit, merge or push. Backend compilation/test used classes and no executable application JAR/WAR.
