# Cowry frontend functional upgrade — 18 December 2026

Target: `CowryAssets`; source: `development` at `77835833dfe63d99f0f8b0206e2484075edb569a`.

Bancro branding, login/MFA and published functional fixes are integrated. Nine merge conflicts were resolved explicitly. Unfinished local digital-banking work is excluded.

Existing Azure workflows `ci-deploy.yml` and `prod-deploy.yaml` are preserved byte-for-byte, including triggers, environments, secret references and destinations.

- Frontend: https://community-cowry-app.yellowstone-f096dd2c.eastus.azurecontainerapps.io/
- Backend: https://fineract-cowry-app.yellowstone-f096dd2c.eastus.azurecontainerapps.io/fineract-provider/api/v1
- Existing API URL list, tenant defaults and runtime environment overrides retained.
- `FINERACT_API_URL` is supported through the existing `fineractApiUrl` runtime key; an explicit `baseApiUrl` retains precedence.
- Existing `corvenid: yellowstone` gateway header retained.
- Public deployed `assets/env.js` confirmed the Cowry backend origin before merge. No new mandatory frontend environment variable is introduced.

Local validation: six environment-preservation checks, fourteen authenticator checks and fifty login/date-component tests passed. The production-optimised local build uses the existing offline-validation option to skip downloading external fonts only. Azure continues to use its original workflow build.
