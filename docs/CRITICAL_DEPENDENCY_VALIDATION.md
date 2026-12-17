# Critical dependency remediation

Scoped overrides upgrade Piscina to 4.9.4, websocket-driver to 0.8.3 and tar to 7.5.24. The previously validated request/form-data override remains. Environment files and application source are unchanged by this patch.

Validated in the isolated dependency workspace on Windows, Node 22.16:

- 3,076 frontend tests passed (`security-tar7-tests.log`).
- Production/offline-validation build passed, hash `4ecb4f2df608bd12` (`security-tar7-build.log`).
- `node scripts/check-critical-dependencies.cjs` exercises tar archive creation/extraction, a Piscina worker and a faye-websocket client/server handshake and echo. The equivalent script passed from the workspace root.
- npm audit: 126 findings, comprising 0 critical, 43 high, 79 moderate and 4 low (`audit-tar7-candidate.json`). Security is NOT closed; high findings still fail the security gate. No advisories were suppressed.

Tar 8 was rejected after the dedicated archive test failed, despite a passing application build and suite. Tar 7.5.24 passed that check and the full application revalidation. The CI Node 24 environment still needs its normal remote checks. This patch does not establish deployment acceptance or fix online document-storage reads.
