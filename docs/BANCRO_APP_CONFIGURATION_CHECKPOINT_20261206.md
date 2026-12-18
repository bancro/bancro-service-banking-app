# App configuration checkpoint — 6 December 2026

This closes the persisted organisation-profile portion of OPEN-02. It does not close customer-app branding or publishing integration. All implementation remains in the isolated workspace; publication is held.

- [x] Replaced the unbound Material accordion with the approved native form, consistent card headings, outline icons, full-width layout and live profile preview.
- [x] Added tenant-scoped persisted organisation name, introduction, description, preferred language/date format, email, phone and HTTPS website fields. Optional contact fields can remain empty.
- [x] Read/update permissions enforced by the backend. Read-only UI cannot save. Each save checks its revision and records an audit row in the same transaction. Stale writes return HTTP 409 without overwriting newer settings.
- [x] Server rejects unsupported fields/preferences, malformed input, invalid contacts, oversized text and unsafe website schemes. UI blocks duplicate submissions and retains drafts after errors; ambiguous responses require reload.
- [x] Six backend tests and 13 actual local API checks passed. Actual checks cover migration/read, save/reload, audit, stale-write rejection and unchanged values, unsafe website, invalid email, unsupported language, unknown field, anonymous read/write rejection and original-profile restoration.
- [x] Frontend production build, app/spec TypeScript, all HTML, changed styles, 24 self-service/UI tests and 13 navigation tests passed. No executable application JAR/WAR built.
- [x] In-app browser verified save confirmation, persisted data after reload, live preview, Discard changes and restored original empty contact/description settings afterward. Synthetic contact details only were used for screenshots.
- [x] At 390 px the document width remained 390 px; the form and preview each measured 355 px and stacked without horizontal overflow. Viewport override reset.
- [x] Actual source repositories remain unchanged: backend clean; existing unrelated frontend untracked prepare-product-layout.mjs and validation/ preserved. No apply, commit, merge or push.
- [ ] Original placeholder logo/favicon/cover upload and mobile/web theme/font controls are not implemented. They are not presented as working settings. No consuming customer-app source or existing branding configuration endpoint was found in the inspected two repositories; integration and deployment acceptance remain open.
- [ ] Real customer provisioning, role/office combinations and remaining OPEN workstreams are not signed off by this checkpoint.

## Evidence

- logs/app-configuration-final-results.json: seven passing frontend gates.
- logs/app-configuration-backend-results.json: compilation and focused backend tests.
- logs/app-configuration-local-results.json: thirteen passing runtime API checks.
- screenshots/224-app-configuration.jpg: desktop profile/preview using synthetic contact details.
- screenshots/225-app-configuration-mobile.jpg: mobile form at 390 px.
- app-configuration-changed.json and review-artifacts/app-configuration-before: reviewed paths and source backups.

The initial runtime request was blocked by the restricted loopback execution environment; the authorized local check succeeded through elevated execution. Initial UI validation caught an unregistered Save icon and stylesheet spacing; both were fixed before the final checks. The screenshot data was subsequently restored to the original profile; audit records of these local validation saves remain.
