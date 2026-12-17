# Multipart dependency security follow-up

- [x] Pin request's form-data dependency to patched 2.5.7 using a scoped npm override.
- [x] Preserve unrelated lockfile entries and existing Protractor test coverage.
- [x] Clean npm install completed in the isolated dependency workspace.
- [x] Local regression verifies header-injection escaping, distinct multipart boundaries and an actual request multipart upload to a loopback server.
- [x] Authenticator, joint-account and data-form checks passed.
- [x] Production/offline-validation build passed, hash 15987f085d60b12f.
- [x] Fresh audit has no form-data finding; critical findings decreased from five to three. Total findings: 128 (3 critical, 45 high, 76 moderate, 4 low).
- [ ] Overall dependency security gate remains open.

Run `node scripts/check-multipart-security.cjs` after installing dependencies. The check sends synthetic bytes only to a temporary loopback server and closes it afterwards. This patch does not change application uploads, document storage configuration or historical online documents.

Evidence is retained in the isolated `bancro-dependency-closeout` workspace: security-formdata-ci.log, security-multipart-check.log, security-formdata-build.log, security-authenticator.log, security-joint.log, security-data-forms.log and audit-formdata-final.json. Local validation used Node 22; the release CI uses Node 24. The full 3,076-test suite passed on the preceding release, not rerun for this narrowly scoped tooling dependency patch.
