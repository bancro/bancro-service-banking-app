# Templates checkpoint — 6 December 2026

- [x] Full-width native template library with search, entity/format filters, stable sorting, pagination, empty/error states and permission-aware actions.
- [x] Shared create/edit editor with numbered icon sections, native metadata/mapping fields, rich document editing, plain-text SMS mode and sanitized layout preview.
- [x] Default mappings use the signed-in tenant. Entity changes preserve content and customized mappings. Static templates retain intentionally empty mappings.
- [x] Required content, unique mapper keys, correct mapper ordering, permission checks, pending guards, failed-save draft retention and dismissed-delete handling tested.
- [x] Local synthetic Document create/edit/save/reopen and Cancel passed in the in-app browser. Search/reset and responsive preview passed; 390px viewport/document widths match.
- [x] Production frontend build, app/spec TypeScript, all HTML and all SCSS passed. Focused suite: 31 tests (27 Templates flow checks plus four shell checks).
- [ ] Live template delivery, dynamic customer/loan merge rendering, SMS delivery and permanent deletion acceptance remain outside this checkpoint. No financial action or permission grant was performed.

Evidence: `../../logs/templates-final-results.json`, `../../logs/templates-browser-review.json`, `../../logs/templates-local-tests.log`.

![Saved synthetic template preview](E:/ChatGPT/Codex/ui-local-validation-20261204/screenshots/204-template-saved-preview.jpg)

![Mobile template preview](E:/ChatGPT/Codex/ui-local-validation-20261204/screenshots/205-template-preview-mobile.jpg)

![Template library](E:/ChatGPT/Codex/ui-local-validation-20261204/screenshots/206-template-library.jpg)

Scope: isolated local synthetic records. No application JAR/WAR. Deployment follow-up belongs to the user. The library API returns the full template collection; its presentation pagination is local. Migrated report tables retain backend pagination separately.

Validation provenance: the final shared build, app/spec TypeScript, HTML and SCSS gates include both Templates and report-label changes. The 31-test Templates run supplies the focused behavior gate. Intermediate failures remain in templates-local-results.json; the combined final gate record does not erase them.
