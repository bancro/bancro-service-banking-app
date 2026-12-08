# Ad-hoc query administration checkpoint — 7 December 2026

- [x] Directory, create, edit and details routes use shared native controls, headings, icons, paginated directory and review/removal popups. Mobile width verified at 390 px. Images 368–370.
- [x] Fixed backend activation parsing and custom-interval validation. Eight backend tests pass. UI preserves optional values and custom schedules, validates lengths/days, locks duplicate/uncertain writes and checks permissions and record identity after review.
- [x] Fifty-one focused UI/shell tests pass, including real review popup. Production frontend build and app/spec/HTML/style checks pass.
- [x] Twenty-one local API/browser-readback checks pass. Browser-reviewed name saved; zero interval blocked; discard and removal cancellation preserved original values. Owned inactive query deleted and exact empty baseline restored.
- [ ] Scheduled execution, independent approval and external email delivery remain unverified. No query executed, destination table created or email sent. Saving an email address does not itself send email with this scheduler.
- [ ] Remaining administration forms and broader regression/workflow checks remain open. Last full frontend result: 2,062 passing / 220 failing (2,282 total). Backend full rerun is in progress.

Local workspace only; publication hold continues. No source-repository copy, commit, merge, push or application JAR/WAR.
