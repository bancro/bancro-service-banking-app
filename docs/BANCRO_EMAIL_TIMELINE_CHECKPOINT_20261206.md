# Queued email delivery timeline — 6 December 2026

- [x] Added append-only attempt-start, SMTP-accepted, failed and retry-queued events. Worker events commit separately so a later batch rollback cannot erase the observed attempt; retry events participate in the command transaction. No body, password or provider exception text is stored.
- [x] Added a paged read-only timeline API with the same READ_EMAIL and office scope as delivery history. The application exposes no event-edit/delete operation. This is an operational history, not database tamper-proof storage.
- [x] Native Events popup supports paging, error/empty states, cancellation and a 390 px viewport without horizontal document overflow. Earlier unrecorded attempts are not invented.
- [x] Backend compilation and 23 tests passed. Production build, app/spec lint, HTML/style checks and nine UI tests passed.
- [x] Nine local API checks passed, including actual audited retry insertion, earlier-event preservation, duplicate retry rejection, backend paging, empty/missing records and unauthenticated rejection.
- [x] Desktop/mobile popup screenshots 235–236 inspected; Close preserves the message. Both owned message fixtures and their simulated history were removed after verification.
- [ ] Real loan-event worker and external SMTP/inbox acceptance remain open. Local batch-manager and loopback protections were preserved. Worker event wiring has automated test evidence; the displayed historical attempts are explicitly simulated fixtures, not SMTP receipts.
- [ ] Welcome emails use a separate path. Welcome-send failure recovery and its operational history remain open.

Evidence: logs/email-timeline-backend-results.json, email-timeline-ui-results.json, email-timeline-local-results.json and screenshots/235-email-delivery-events.jpg, 236-email-events-mobile.jpg in the isolated workspace. No executable application JAR/WAR or source-repository publication.
