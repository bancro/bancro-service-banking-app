# Bancro MVP10 — POS / PTSA / ISO 8583 Integration

## Milestone purpose

MVP10 extends the Bancro MVP9 baseline with a production-safe POS/PTSA integration boundary, administrator configuration surfaces, and a clearer Teller login/onboarding experience. The milestone is additive: existing Fineract accounting, teller, NIP, NPS, reconciliation, financial controls and Current Activity Trail remain authoritative.

## Administrator configuration UI

The former **Payments Operations** workspace is now presented as **Bancro Administration & Operations**.

The administrator can configure or review:

- Teller login/readiness: user enabled state, user-to-staff linkage, Teller permission and active cashier/teller assignment.
- NIBSS/NIP readiness, certification evidence and official participant-directory import.
- NPS/ISO 20022 readiness, certification evidence and official participant-directory import.
- Institution/branch/teller/cashier financial-control profiles and limits.
- Accounting mapping maker/checker, customer-fee debit switch and Fineract Savings Charge ID.
- Branch business-day/EOD controls and teller variance approvals.
- Payment policies, maker/checker queue, operational alerts, disputes and fraud/risk rules.
- Merchants: create, edit, settlement account, MDR and active/inactive state.
- POS terminals: TID, merchant, serial, PTSP, routing mode, NIBSS/UPSL primary/secondary/active route, terminal profile, MCC, registered latitude/longitude/address, configurable geofence radius, certification state and active/inactive state.
- POS/PTSA certification cases and evidence.
- POS simulator/certified-gateway UAT, financial request, advice, reversal and terminal heartbeat.
- POS settlement/reconciliation preview and batch preparation.
- Webhook subscriptions and card-processor readiness.

### Secret-management boundary

Passwords, API secrets, TLS client private keys/certificates, HSM master/session keys, PIN/MAC keys and other cryptographic material are intentionally **not browser-editable**. The admin UI exposes readiness/configuration status while secrets remain in the deployment secret manager/HSM boundary.

## Teller login and onboarding

A Teller does **not** use a shared teller/cashier password.

The setup chain is:

1. Create or identify an active staff member.
2. Create a Bancro/Fineract application user and link that user to the staff record.
3. Assign the seeded **Bancro Teller** role. A checker/supervisor should use the separate **Bancro Teller Supervisor** role/account.
4. Under **Organization → Teller Operations**, create/select the branch Teller and create an active Cashier assignment for that staff member, including the permitted business dates/times.
5. Allocate opening float through the teller/vault cash-control process when required.
6. The Teller opens the normal Bancro login page (`/#/login`) and signs in with the individual username/password (plus password-reset/MFA controls if enabled).
7. A Teller-only login is automatically routed to `/teller-workstation`.
8. Teller Workstation calls the authenticated session endpoint; the backend resolves the logged-in application user to the linked staff record and current active cashier assignment.

The administrator's **Teller Login & Access Readiness** grid reports exactly what is missing if a teller cannot start a session: disabled user, missing staff link, missing Teller permission, or missing active cashier assignment.

### Seeded role boundaries

**Bancro Teller** receives the minimum workstation/control permissions plus read/create Payment permissions needed for institution/reference data and NIP name enquiry. It does not receive generic Payment update/submit permission, so it cannot bypass the staged teller-command path for live external payments.

**Bancro Teller Supervisor** receives checker-oriented Teller permissions and read-only Payment reference access. Maker/checker users must be distinct.

## POS/PTSA integration delivered

### Additive migration

`0158_bancro_pos_ptsa_iso8583_integration.xml`

It adds:

- production terminal/PTSA configuration fields;
- POS transaction ISO 8583 metadata and idempotency indexes;
- `bancro_pos_gateway_exchange`;
- `bancro_pos_certification_case`;
- `bancro_pos_settlement_batch`;
- Bancro POS permissions;
- Bancro Teller and Bancro Teller Supervisor seeded roles and permissions.

No previous Bancro migration is renumbered or rewritten.

### ISO 8583 orchestration boundary

Bancro now maintains a canonical ISO 8583 transaction field model for:

- 0200 financial requests;
- 0220 financial advice;
- 0420 reversal advice;
- 0800 network-management/heartbeat requests.

The certified gateway/HSM boundary remains responsible for final provider-certified TCP framing, bitmaps, MAC/PIN/EMV cryptography, key exchange and any proprietary/private-field layout. Bancro does not claim that its canonical object is itself the final certified NIBSS/UPSL wire packager.

### Provider modes

- `SIMULATOR` — default and safe for UAT; sends no production POS traffic.
- `LIVE` / `CERTIFIED_GATEWAY` — safe-off until live flag, HTTPS gateway configuration, TLS/mTLS boundary and HSM readiness are supplied.

Provider exchange audit stores operational metadata and request/response hashes rather than credentials, PIN data or raw sensitive payloads.

### Merchant and terminal controls

MVP10 supports:

- merchant create/edit/deactivation;
- settlement account and MDR;
- merchant-to-terminal assignment;
- TID/serial/PTSP configuration;
- NIBSS/UPSL primary/secondary routing and current active route;
- terminal certification state;
- terminal registered address and coordinates;
- administrator-configurable geofence radius;
- terminal heartbeat/last geo check.

The default geofence for newly configured terminals is 70 metres in line with the later CBN update; it remains configurable because certified-provider/regulatory requirements can change.

### Transaction safety

- Idempotency-Key support.
- Duplicate suppression by terminal/STAN/RRN/type.
- Live transactions require active merchant, active terminal, certified terminal/application and valid registered geolocation.
- UNKNOWN/uncertain financial outcomes are not blindly replayed to the secondary route.
- Reversal only marks the original transaction REVERSED after a confirmed provider reversal/success response.
- POS activity is captured in Current Activity Trail.

### Dual connectivity

The terminal profile stores primary/secondary PTSA routes (NIBSS/UPSL) and active route. The certified gateway is expected to prove the required dual connectivity and failover behavior during certification. Bancro deliberately does not perform an unsafe automatic second financial submission after an uncertain first send, because that can create duplicate debits.

### Settlement

MVP10 prepares merchant/day POS settlement totals and reconciliation batches. PURCHASE values are positive and REFUND values reduce gross settlement.

Actual merchant credit and POS settlement GL posting remain safe-off until the bank approves the merchant account/GL settlement semantics. No parallel ledger is introduced.

## Certification evidence

MVP10 seeds certification cases covering:

1. PTSA terminal/application certification.
2. Merchant/TID onboarding and parameter profile.
3. 0200/0210 financial messaging.
4. 0220/0230 advice.
5. 0420/0430 reversal.
6. 0800/0810 network management.
7. Duplicate/idempotency behavior.
8. Geolocation/geofence evidence.
9. Dual NIBSS/UPSL routing/failover evidence.
10. Settlement/reconciliation.
11. HSM/PIN/MAC/key boundary.
12. Production monitoring/audit/runbook.

Recording a case as PASSED inside Bancro is an evidence tracker only; it does not replace NIBSS/UPSL/PTSA/provider or CBN certification/sign-off.

## Current Nigerian POS requirements reflected in the design

The implementation follows the current direction published by NIBSS/CBN: PTSA certification and terminal-management oversight, geographic identification/geofencing of POS terminals, and dual NIBSS/UPSL connectivity/failover. The administrator-configurable geofence avoids treating an old radius as permanent regulation.

Official references reviewed during MVP10:

- NIBSS — Payment Terminal and Application Certification: https://nibss-plc.com.ng/payment-terminal-and-application-certification/
- NIBSS — PoS Recertification: https://nibss-plc.com.ng/payment-terminal-and-application-certification/pos-recertification/
- CBN — Reforms and Initiatives: https://www.cbn.gov.ng/AboutCBN/Reforms.html

## Validation completed

Passed in the artifact environment:

- Bancro Security source smoke.
- Payments MVP1 smoke.
- Teller Workstation MVP2 smoke.
- NIBSS/NIP MVP3 smoke.
- Settlement & Reconciliation MVP4 smoke.
- Production Operations MVP5 smoke.
- Banking Controls MVP6 smoke.
- Financial Controls MVP7 smoke.
- NIBSS/NIP Production MVP8 smoke.
- NPS/ISO 20022 MVP9 smoke.
- POS/PTSA/ISO 8583 MVP10 backend smoke.
- All applicable inherited frontend Bancro smoke suites through MVP10.
- Liquibase 0158 XML parse and tenant changelog parse.
- Docker/Kubernetes YAML parse.
- Java 21 changed-source parser-level scan: no syntax-category diagnostics.
- TypeScript 5.8.3 changed-source scan: no syntax-category diagnostics.

### Build-environment limitation

A dependency-resolved Gradle compile was attempted. The Gradle wrapper cannot download Gradle 8.6 because `services.gradle.org` is unreachable from the artifact environment. The frontend source tree also has no `node_modules`, so a full Angular dependency-resolved build cannot be run here. These builds remain a connected-CI requirement and are not claimed as passed.

## Production-safe boundaries still in place

- No browser storage/editing of POS cryptographic secrets.
- No raw PIN/CVV storage.
- No fake HSM implementation.
- No claim of final provider-certified private-field/EMV/MAC packing without official integration material.
- No blind replay/failover of UNKNOWN financial requests.
- No merchant settlement GL posting before bank-approved mappings and accounting semantics.
- No certification claim without actual provider/regulator evidence.

## Recommended next milestone

**MVP11 — Card Processor / Scheme Integration & HSM Boundary**

This should build on the existing tokenized card-management foundation and cover certified processor APIs, issuance/activation, authorization controls, hotlisting/blocking, processor webhooks, scheme/processor reconciliation, HSM-backed PIN/MAC/key operations, key ceremonies, PCI boundaries and certification evidence — while keeping live cryptography safe-off until the selected bank processor/HSM/vendor specifications are supplied.
