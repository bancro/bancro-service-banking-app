# Maker-checker configuration interface — 7 December 2026

- [x] Replaced Material list/checkbox layout with shared native filters, paged table, icon actions and an explicit review popup. Categories are deduplicated without assuming server sort order.
- [x] Changes persist across categories/search/pages; Cancel restores an independent snapshot. Only changed task settings are sent, and unchanged/reverted edits cannot be submitted.
- [x] Update permission is checked before editing and again after review. Duplicate submission, timeout, failed-save recovery, stale requests and destruction are covered by automated checks. Saved server data is reloaded after submission; queued approval is not presented as an immediate effective change.
- [x] Production build, app/spec lint, all HTML templates, selected SCSS and 16 focused component/shell tests passed.
- [x] In-app browser loaded all 644 actual local task settings, paged 1–20 to 21–40, filtered tasks, opened the exact-change review, returned through Keep editing and cancelled. Refresh confirmed the original CREATE_ADDRESS setting. No approval setting was saved.
- [x] Desktop and 390 px mobile screenshots inspected; document width equals viewport width. The wide table scrolls within its own container. Local Bancro payment create/update settings visibly require approval.
- [ ] Actual permission-setting submission and its downstream approval/execution acceptance remain open. This UI checkpoint does not change or weaken any existing approval requirement.

Evidence: logs/maker-checker-native-results.json, maker-checker-native-tests.log; screenshots/241-maker-checker-review.jpg, 242-maker-checker-native.jpg and 243-maker-checker-mobile.jpg. Source-repository publication remains held. No executable application JAR/WAR was built.
