# Core demo deployment

- Source branch: `core-demo`, initially copied from `development`.
- Website: `https://core.bancro.io`.
- Backend: `https://bancro.io:8443`, deployed from the backend `bancro` branch.
- Data, customer accounts and MFA enrollment are shared with that backend; this is a separate frontend, not a separate banking database.
- The existing frontend compatibility workflow builds once, runs lint, browser tests, functional checks and npm audit, and requires every gate to pass before publishing.
- Deployment uses the existing Windows self-hosted runner. It discovers the dedicated IIS site by its exact HTTPS host binding. The site must already exist in the hosting administrator's area with a valid certificate. Missing configuration stops the job before publication.
- DNS, certificates, IIS bindings, backend files and MFA keys are never changed by this pipeline.
- Each deployment backs up the prior website, preserves existing IIS settings, publishes assets before the entry page, and checks the public revision and backend configuration. Failed checks restore prior files.
- `deployment.json` identifies the frontend revision and backend destination. No credentials are published.
- Future `development` fixes reach this site after merging them into `core-demo`; the branch is not automatically overwritten.

Local deployment-script acceptance: `powershell -NoProfile -File scripts/Test-CoreDemoDeployment.ps1`. This uses isolated files and mocked IIS/HTTP only.
