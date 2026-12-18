# Funds administration — 7 December 2026

- [x] Directory, details, create and edit use shared native layout, card headings, icons, table, fields and review popup. Search/sort/paging/empty states work; guided setup no longer references a nonexistent popover target.
- [x] Required/length validation, changed-only payloads, optional reference clearing, exact permissions, review/draft guards and pending/timeout/uncertain/approval handling pass 36 focused UI tests. Production build and app/spec/HTML/style gates pass.
- [x] Fifteen local API/readback/cleanup checks pass. Browser search, review/Keep editing, actual save, cancelled edit, blank validation and 390 px layout verified. Owned unreferenced synthetic fund removed; original three funds unchanged.
- [x] Images 319 directory, 320 review and 322 loaded mobile form captured. Image 321 was a viewport transition and is not acceptance evidence.
- [ ] Independent maker-checker approval and exhaustive restricted-role combinations remain open.

Evidence: logs/funds-native-results.json, funds-native-recheck-results.json, funds-api-checks.json. Changes isolated and unpublished. No executable application JAR/WAR built.
