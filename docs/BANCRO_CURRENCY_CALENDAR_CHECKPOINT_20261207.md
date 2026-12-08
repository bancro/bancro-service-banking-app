# Currency, operating calendar and regression checkpoint — 7 December 2026

- [x] Currency directory and editor use native shared controls, search/sort/paging, draft additions/removals, a review popup, and permission/pending/uncertainty guards. No immediate save when a selection is changed.
- [x] Currency API: nine checks pass, including a temporary EUR addition/readback/removal and exact restoration of the original NGN/USD configuration. No balances modified.
- [x] Working Days uses native weekday controls, an explicit current/proposed review, empty-week prevention, strict supported recurrence parsing, exact update permission and guarded saves. Locale and mandatory recurrence retained in requests; separate holiday flag preserved.
- [x] Working-day API: eight checks pass. Invalid recurrence uses the existing 403 data-integrity response; other validation failures use 400. An unchanged-policy update and complete readback pass. No scheduling values changed.
- [x] 66 focused UI tests (32 currency, 30 calendar, 4 shell), production build, app/spec lint, HTML and styles pass. Final mobile selector refinement passed style lint and browser review. Desktop and 390 px layouts verified; final images 334 review, 336 desktop, 339 calendar review, 340 mobile calendar, 341 final calendar, 342 final mobile currencies.
- [x] Seven more legacy test fixtures repaired using actual component inputs and locale configuration. Eight navigation/dynamic-form tests pass. Fixed a real centre-navigation bug reading meeting details from the summary instead of centre data.
- [x] Backend compilation and all 1,036 regression tests pass, with application JAR/WAR tasks excluded.
- [ ] Full frontend regression is not yet green; use the latest full-suite results, not the focused test count.
- [ ] Remaining administration forms and independent maker-checker/workflow execution remain open. Changed working-day policy execution was deliberately not performed.

Evidence: logs/working-calendar-native-results.json, currencies-api-checks.json, working-calendar-api-checks.json, navigation-regressions-results.json and backend-results.json. Changes remain in the local validation workspace; publication hold remains in force.
