# Roles & Permissions — 7 December 2026

- [x] Native directory/create/description/permission screens use shared cards, typography, icons, inputs, tables and review popups. Guided setup continues to Users.
- [x] Correctly groups unsorted permission metadata; search/paging retain drafts. Discard restores saved access across groups. Payload includes only changed codes, including explicit access removal.
- [x] Exact action permissions, protected system role, changed draft/role, duplicate request, pending/timeout/uncertain response, approval notice and teardown safeguards pass 42 UI tests. Production/app/spec/HTML/style gates pass; affected checks rerun after theme-binding fixes.
- [x] Twenty-one actual read/unchanged checks cover nine local roles and their unique typed permission flags. All nine roles remain identical after browser validation; no access was granted or revoked.
- [x] Browser verified directory search, permission paging/filter, review/Keep editing/Discard, description Cancel, blank-name validation, protected role and 390 px editor without overflow. Images 311 directory, 312 review, 313 mobile. Image 310 exposed missing theme bindings and is not acceptance evidence.
- [ ] Actual role creation/permission writes, independent approval and every restricted-role combination remain open. Earlier automatic approval review rejected the temporary user/READ_USER-role fixture because a specific security-access grant was not authorized; no bypass or new grant was attempted.

Evidence: logs/roles-native-results.json, roles-native-recheck-results.json, roles-read-checks.json, roles-detail-baseline.json. Isolated workspace only; publication held. No executable application JAR/WAR built.
