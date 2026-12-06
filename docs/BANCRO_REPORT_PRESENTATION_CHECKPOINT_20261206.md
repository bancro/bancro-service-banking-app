# Report presentation checkpoint — 6 December 2026

The user accepted the reports and requested moving on. Further report polishing was stopped.

- [x] Table/PDF presentation labels clarify legacy aliases and spelling; raw CSV headers, API aliases and values remain unchanged.
- [x] Single-record PDFs use a compact portrait field/value layout; empty wide reports use one portrait page. Multi-record wide reports retain labelled continuation parts and row identity.
- [x] Text table columns have more room; numeric values are kept together and numeric headings align with them.
- [x] Final backend compilation and 13 focused report/PDF tests passed, including precise decimals, Unicode, all 25 fields in the compact single-record fixture, all wide-table values, empty results and repeated multipage headings.
- [x] All six frontend gates and 15 report-focused tests passed. The subsequent email-phase production build includes these report changes.
- [x] Earlier full 48-report presentation audit completed against synthetic local data (47 populated, 1 empty); CSV counts/headers and PDF bounds/fonts were checked. All 48 first-page renderings were reviewed.

Evidence: logs/report-presentation-local-results.json, logs/pdf-layout-local-results.json and logs/report-presentation-20261206.json in E:/ChatGPT/Codex/ui-local-validation-20261204. Renderings are under screenshots/report-presentation-20261206; screenshot 207-report-friendly-headings.jpg shows the label update before the final text-column width adjustment.

The 48-report audit and its screenshots precede the last single-record layout and row-number width adjustments. Those final adjustments have the focused backend regression evidence above; a fresh full 48-report regeneration was not performed after the user accepted the reports and asked to move on. Do not represent the earlier renderings as final layout screenshots.

Existing migration acceptance remains complete locally. Deployment/role acceptance remains OPEN-07; this document does not close that workstream. No application JAR/WAR was built.
