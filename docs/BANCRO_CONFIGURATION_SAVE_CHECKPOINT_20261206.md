# Global configuration save acceptance — 6 December 2026

- [x] Real local save/reload for switch, number, text and date, with persisted command audit.
- [x] Invalid switches, fractional/negative/overflow numbers, unsupported fields and invalid/overlong text return field-specific validation errors. Rejected updates preserve saved values.
- [x] Optional number clearing remains null on readback instead of becoming zero. Zero, maximum supported integer and 100-character text boundaries pass.
- [x] Read-only role can read but cannot update; role without read permission and invalid credentials are denied.
- [x] Browser save/reopen and Cancel verified. Mobile validation fits 390 px without horizontal overflow.
- [x] Four backend regression tests, 15 frontend tests, frontend production build, app/spec checks and all HTML templates passed. No executable application JAR/WAR was built.
- [x] All 25 local acceptance checks passed. Temporary role/user and disposable configuration removed; audit history retained.

Evidence: workspace logs/global-configuration-local-results.json, global-configuration-backend-results.json and global-configuration-ui-results.json. Screenshots: 228-system-configuration-saved.jpg and 229-system-configuration-validation-mobile.jpg (synthetic local setting only).

Initial runtime probes found three actual API defects (invalid switches accepted, decimals/overlong text caused server errors), a wrong negative-number error field, and nullable-number readback reported zero. These are fixed in the isolated workspace. The audit assertion was corrected to check the persisted command because this API does not return a commandId for successful direct updates.

This closes direct global configuration save/validation/permission acceptance. Business Date processing, maker-checker configuration approval, scheduler execution and live operational changes remain separate unchecked scope. No operational setting was changed. Changes were not copied to E:/Source, committed, merged or pushed.
