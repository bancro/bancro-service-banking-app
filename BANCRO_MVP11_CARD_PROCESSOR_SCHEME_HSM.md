# Bancro MVP11 — Card Processor / Scheme Integration & HSM Boundary

## Delivered

- Additive Liquibase `0159_bancro_cards_processor_hsm_integration.xml`.
- Administrator-managed non-secret card processor profiles with SIMULATOR / LIVE / CERTIFIED_GATEWAY modes.
- HSM profiles containing provider/model, PCI approval reference and key aliases only; no clear key material.
- Card product configuration for scheme, type, processor/HSM profile, channels and default limits.
- Maker-checker lifecycle requests for ISSUE, ACTIVATE, BLOCK, UNBLOCK, HOTLIST, REPLACE, CLOSE and PIN_REISSUE.
- Live card operations remain safe-off until processor and HSM live flags, HTTPS profile and secret-managed credentials are configured.
- Legacy direct card create/status endpoints are simulator-only to prevent bypass of maker-checker.
- Card processor exchange audit retains metadata and SHA-256 hashes, not raw provider payloads.
- Secret-protected asynchronous processor-event endpoint with idempotent event IDs.
- Scheme/processor transaction metadata ingestion and daily reconciliation preview/batch preparation without a parallel ledger.
- HSM key-ceremony evidence recording for references, aliases, versions and KCV only.
- Certification evidence cases covering PCI DSS, processor/scheme onboarding, HSM/PIN boundary, lifecycle, events/reconciliation and operational runbooks.
- Current Activity Trail coverage for card-program and HSM control changes.

## Sensitive-data boundary

Bancro rejects full PAN, CVV/CVC, PIN, PIN blocks, clear keys, key material, private keys and secret keys from MVP11 administration and processor-event requests. The certified processor/HSM/card-personalization environment owns cryptographic operations. Bancro persists masked PAN/last-four, opaque processor identifiers, configuration metadata and hashes only.

## Safety boundaries

- `BANCRO_CARD_PROCESSOR_LIVE_ENABLED=false` by default.
- `BANCRO_HSM_LIVE_ENABLED=false` by default.
- API credentials and processor webhook secret belong in the deployment secret manager.
- TLS/mTLS private keys/trust remain a JVM/container deployment concern.
- UNKNOWN provider outcomes do not mutate local card state; reconcile processor state before retrying.
- Hotlisted cards cannot be unblocked; replacement is required.
- Maker cannot approve/reject their own lifecycle request.
- Processor/scheme reconciliation is evidence/control data only; Fineract remains the financial ledger.

## Validation

All available Bancro backend source-smoke suites Security through MVP11 and all applicable frontend suites pass. Liquibase XML and deployment YAML parse. Java 21 changed-source scan has zero syntax-category diagnostics. TypeScript 5.8.3 changed-source scan has zero syntax diagnostics; only Angular/RxJS module resolution is unavailable because `node_modules` is absent. The dependency-resolved Gradle build remains pending connected CI because Gradle 8.6 cannot be downloaded in this artifact environment.
