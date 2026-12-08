# Hooks — 7 December 2026

- [x] Native directory, create/edit/detail screens and event/review popups use the shared typography, icons, tables and responsive cards.
- [x] All four backend templates render their actual configuration schema. Fixed stale fields after template changes and event actions taken from the wrong entity; SMS Phone Number is included.
- [x] Configuration is mapped by field name; stored token fields are masked in details and retained without prefilling the editor. This is a UI safeguard, not a backend secret-storage claim.
- [x] New hooks default inactive. Required fields, lengths, HTTP(S) URL, content type, supported unique events, reviewed draft, permission rechecks, duplicate saves, uncertain responses and teardown pass 46 focused tests. Production build and all app/spec/HTML/style gates pass.
- [x] Eleven actual API/readback/cleanup checks pass for one inactive synthetic Web hook using an owned loopback-only validation destination. No external destination or event delivery was enabled. Original empty hook list restored.
- [x] Browser verified actual edit/save/readback, delete Cancel, all four template layouts, selected-entity actions, event popup and 390 px layout. Screenshots: 304 review, 305 directory, 306 mobile event popup.
- [ ] Real channel activation/delivery, external provider acceptance, independent approval and exhaustive restricted-role combinations remain open.

Evidence: logs/hooks-native-results.json, hooks-native-tests.log, hooks-api-checks.json, hooks-fixture.json. Isolated workspace only; publication held. No executable application JAR/WAR built.
