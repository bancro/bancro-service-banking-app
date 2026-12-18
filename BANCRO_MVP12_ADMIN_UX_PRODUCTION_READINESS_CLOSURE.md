# Bancro MVP12 — Administrator UX & Production Readiness Closure

This checkpoint supersedes MVP11 and closes the internal administration/readiness gaps identified after the Cards/HSM milestone.

## Build correction

`fineract-core` now owns deterministic Avro build wiring. Core compilation explicitly depends on `:fineract-avro-schemas:buildJavaSdk` and `:fineract-avro-schemas:compileJava`, and the Avro project output is explicitly included on the core compile classpath. This addresses clean Windows builds where core compilation previously started without generated `org.apache.fineract.avro.*` classes.

## Administration closure

- Non-secret integration profiles for NIP, NPS, POS, Cards, HSM and webhooks.
- Runtime NIP/NPS/POS certified-gateway endpoint selection reads the administrator profile while deployment flags/credentials remain a hard safety boundary.
- Dedicated paths for name enquiry, submit/financial, status/requery, reversal, return, cancellation, advice, network/heartbeat and health operations.
- Production Activation Center with readiness blockers and maker/checker approval.
- Business-object lookups for offices, tellers, cashiers, GL accounts, savings charges, clients, savings accounts and merchants.
- Payment policy edit/clone/export grid.
- Fraud rule edit/export grid.
- Operational alert lifecycle: OPEN → ASSIGNED/ACKNOWLEDGED → INVESTIGATING → RESOLVED.
- Dispute lifecycle: OPEN → ASSIGNED/INVESTIGATING/PENDING_PROVIDER/AWAITING_CUSTOMER → RESOLVED/REJECTED/CLOSED.
- Webhook subscription update/enable-disable, delivery history, retry and outbox replay.
- Administration-area navigation and Teller Login/Access Readiness diagnostics.
- Integration secrets/private keys/HSM key material remain intentionally excluded from browser storage.

## Database

Additive Liquibase migration `0160_bancro_admin_production_readiness_closure.xml` adds integration profiles, production activation maker/checker and operational workflow metadata. No prior Bancro migration was renumbered or rewritten.

## Validation

All available Bancro backend smoke suites from Security through MVP12 pass, as do all applicable frontend smoke suites. Liquibase XML parses. Java 21 changed-source syntax-category scan and TypeScript 5.8.3 changed-source syntax scan have no syntax diagnostics.

A dependency-resolved Gradle run was attempted in the artifact environment but the Gradle wrapper cannot resolve `services.gradle.org`, so no full `bootJar` success is claimed here. The supplied `tools/verify-mvp12-windows-build.bat` verifies Avro generation, Avro compilation, core compilation and bootJar on the connected Windows workstation.

## External production boundaries

Official NIBSS/NPS/PTSA/card-processor/HSM credentials, certificates, official profiles/schema packs, PCI evidence and provider/regulator certification remain external prerequisites. Browser administration manages non-secret operational configuration and evidence; it never stores clear credentials, private keys, PIN/PIN blocks, CVV/CVC, full PAN or HSM key material.
