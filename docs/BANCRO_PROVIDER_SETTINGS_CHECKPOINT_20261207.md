# Provider settings — 7 December 2026

- [x] SMS, file storage and push notification details/edit screens use shared native fields, cards, icons and review popups. Secrets remain hidden and blank secret fields preserve stored keys.
- [x] Named settings validation, changed-field payloads, permission/draft checks, pending and uncertain results pass 34 focused UI tests. Production build and app/spec/HTML/style checks pass.
- [x] Six API schema/readback checks confirm all three configurations remained unchanged after browser validation and Cancel. No credentials entered, provider contacted or configuration saved.
- [x] Desktop validation and review/Keep editing/Cancel verified; mobile storage form fits 390 px. Images 315 SMS validation, 316 mobile storage, 318 final notification review. Loading-state image 314 is not acceptance evidence.
- [ ] Actual configuration save, credential rotation, independent approval and external provider delivery remain unverified.

Evidence: logs/provider-settings-native-results.json, provider-settings-native-recheck-results.json, provider-settings-read-checks.json. Isolated workspace only; publication held. No executable application JAR/WAR built.
