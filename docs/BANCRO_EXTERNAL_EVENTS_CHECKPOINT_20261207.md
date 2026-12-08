# External events — 7 December 2026

- [x] Native full-width event directory, filters, bounded client-side paging, consistent icons and styled review popup replace Material controls. Saved and draft status are separate.
- [x] Reverting a toggle removes its change; Discard restores the original values. Only reviewed changes are submitted. Refresh cannot discard an ordinary unsaved draft.
- [x] Permission is rechecked after confirmation; changed drafts, duplicate saves, timeout/uncertain outcomes, rejected requests and unconfirmed approval results are handled. Requests and dialogs are cancelled on teardown.
- [x] Thirty-two focused UI tests and production/app/spec/HTML/stylesheet gates pass. Final copy and popup spacing pass the affected HTML/style checks.
- [x] Five actual local read checks verify 99 unique typed event settings and unchanged original values after browser review/Keep editing/Discard. All 99 remain disabled; no event publication was enabled.
- [x] Browser verified search, second page, changed-only filtering, reverting a toggle, review/Keep editing, Discard and 390 px layout without document overflow. Screenshots: 297 directory, 299 mobile, 300 final review popup (298 precedes the table-spacing improvement).
- [ ] Actual event-channel publication, provider delivery and independent approval remain open; these were not exercised by the local read/Cancel validation.

Evidence: logs/external-events-native-results.json, external-events-local-results.json, external-events-original.json. Isolated workspace only; publication held. No executable application JAR/WAR built.
