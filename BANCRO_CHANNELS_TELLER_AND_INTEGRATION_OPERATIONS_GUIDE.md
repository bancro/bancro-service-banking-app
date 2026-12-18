# Bancro Channels, Teller and Integration Operations Guide

**Baseline:** MVP12.6 + Teller UX/User Provisioning hotfix (23 September 2026)

## 1. Purpose

This guide explains how Bancro's branch teller, NIBSS/NIP, NPS, POS/PTSA and card-processing capabilities fit together, what the APIs do, what must be configured before live traffic is enabled, and how operations staff should use the Teller Workstation.

Bancro keeps Fineract as the financial system of record. The channel modules do not create a second customer ledger. They orchestrate customer/account validation, control checks, provider submission, reconciliation, receipts and audit around the existing Fineract posting engines.

## 2. Common operating principles

1. **Authentication is individual.** A teller signs in with a normal Bancro user account. Shared cashier passwords are not used.
2. **User -> Staff -> Cashier assignment.** Teller access is resolved from the authenticated application user to a linked staff record and then to an active cashier assignment for the current business date/time.
3. **Fineract owns financial posting.** Cash deposit/withdrawal uses the savings engine; internal transfers use the account-transfer engine; external transfer flows own the local debit before provider submission.
4. **Maker/checker is preserved.** High-risk or configured operations can be staged for a second authorised user. A maker cannot approve their own request.
5. **Idempotency protects retries.** Posting APIs use idempotency keys and provider references to prevent accidental duplicate financial requests.
6. **UNKNOWN is not treated as failure.** An uncertain external-provider response is re-queried rather than blindly resubmitted or automatically reversed.
7. **Sensitive card/POS secrets do not belong in the browser.** PINs, CVV, clear PAN, HSM keys, processor API secrets and private keys remain outside normal Bancro administration screens.
8. **Simulator is the safe default.** Live NIBSS/NPS/POS/card routes stay disabled until the selected bank/provider onboarding and certification material has been supplied and approved.

## 3. Teller Workstation

### 3.1 Teller onboarding

For a teller to start work successfully:

1. Create or enable the Bancro user.
2. Link the user to the correct staff record.
3. Assign the **Bancro Teller** role.
4. Under Teller Operations, create/select the branch teller and create an active cashier assignment for that staff member covering today's business date/time.
5. Allocate opening cash/float through the approved vault-to-teller process where required.
6. The teller signs in on the normal Bancro login page.
7. Teller-only users are routed to **Teller Workstation** inside the normal Bancro shell, with the sidebar, toolbar and logout available.

The existing login page is intentionally preserved.

### 3.2 What the Teller Workstation does

The workstation supports:

- Cash deposit
- Cash withdrawal
- Transfer between Bancro accounts
- External bank transfer over NIP or NPS
- Account lookup and beneficiary/name enquiry
- Drawer balance/count
- Teller close/EOD controls
- Receipt printing/reprinting with audit count
- Recent teller transactions
- Staged maker/checker decisions where the user has the required checker permission
- Vault/teller cash-control requests where the user has the required permission

The teller screen is deliberately business-facing. Technical provider details are hidden or simplified for teller-only users. Simulator/live state is shown as a simple external-transfer connection status.

### 3.3 Teller API

Base path: `/v1/bancro/teller`

| Method | Path | Purpose |
|---|---|---|
| GET | `/session?currencyCode=NGN` | Resolve current teller/cashier assignment and drawer position |
| GET | `/accounts/lookup?accountNo=...` | Customer savings-account lookup |
| GET | `/transactions?limit=50` | Recent transactions for current cashier |
| GET | `/receipts/{reference}` | Retrieve receipt |
| POST | `/receipts/{reference}/print` | Record original/reprint count and return printable receipt |
| POST | `/commands/{operationType}` | Submit policy-aware teller command |
| GET | `/commands` | List staged teller commands (control permission required) |
| POST | `/commands/{commandId}/decision` | Approve/reject a staged teller command |
| GET | `/cash-control` | List vault/teller dual-control requests |
| POST | `/cash-control` | Submit vault allocation/settlement request |
| POST | `/cash-control/{requestId}/decision` | Approve/reject cash-control request |
| POST | `/balance` | Record physical cash count and variance |
| POST | `/transactions/{id}/requery` | Requery uncertain external transfer |
| POST | `/transactions/{id}/request-reversal` | Request provider-confirmed external reversal |
| POST | `/transactions/{id}/request-cancellation` | Request NPS cancellation/recall where supported |

### 3.4 The 409 "no active cashier session" response

A 409 from `/bancro/teller/session` is an operational setup state, not a failed login. It means one of the following is incomplete:

- the user is not linked to a staff record;
- there is no active cashier assignment for the current business date/time; or
- the teller/cashier setup has not been opened/allocated for the shift.

The UI now shows a friendly setup card instead of exposing the raw HTTP error. A supervisor can complete the assignment while the teller remains signed in; the teller then clicks **Refresh**.

### 3.5 Permissions and "read logs" messages

The Teller Workstation now checks the signed-in user's Bancro permissions before calling teller-control/payment reference endpoints. A teller who does not have activity/control permissions no longer causes background calls that generate repeated permission-error snackbars.

The **Current Activity Trail** remains separate and is only shown/called when the user has `READ_BANCRO_ACTIVITY_TRAIL`.

## 4. NIBSS/NIP Integration

### 4.1 Processing model

NIP external transfer processing follows this sequence:

1. Teller/customer source account is validated.
2. Destination bank and account are captured.
3. NIP name enquiry confirms the beneficiary and returns an enquiry reference.
4. Bancro runs configured limits, fraud/policy and maker/checker rules.
5. The Fineract source-account debit is committed.
6. Bancro submits the canonical request to the configured NIBSS-certified gateway/provider adapter.
7. Provider success completes the transaction and receipt.
8. Provider-confirmed failure triggers the controlled local compensation/reversal path.
9. Timeout/uncertain responses become `UNKNOWN`; funds remain committed and Transaction Status Query/requery determines final state.
10. Provider-confirmed reversal returns funds only after confirmation.

This sequencing prevents a live provider payment from being sent without a corresponding Bancro/Fineract debit.

### 4.2 NIBSS API surfaces

Key payment endpoints include:

- `GET /v1/bancro/payments/institutions`
- `POST /v1/bancro/payments/name-enquiry`
- `GET /v1/bancro/payments/nibss/status`
- `GET /v1/bancro/payments/nibss/health`
- `GET /v1/bancro/payments/nibss/exchanges`
- `GET /v1/bancro/payments/nibss/certification`
- `POST /v1/bancro/payments/nibss/certification/{caseCode}/result`
- `POST /v1/bancro/payments/institutions/import`

The institution directory should be imported from an official bank/NIBSS-supplied source. Bancro does not manufacture a production routing directory.

### 4.3 Live-readiness requirements

Before `LIVE` or `CERTIFIED_GATEWAY` is enabled, operations must provide/configure:

- bank/NIBSS onboarding or certified-gateway contract;
- production HTTPS URLs and operation paths;
- deployment-managed credentials;
- TLS/mTLS truststore/keystore material where required;
- official institution/participant directory;
- approved fee/accounting mappings and savings-charge configuration where customer fees are enabled;
- completed certification evidence and formal sign-off.

Until then, `SIMULATOR` is expected.

## 5. NPS / ISO 20022 Boundary

NPS is implemented as a separate payment rail rather than being disguised as NIP. The current source is certification-ready but remains safe-off for real NPS traffic until the official implementation profile/XSDs, endpoint contracts, participant directory, certificates/credentials and certification evidence are supplied.

The teller can select NPS as the external transfer route. Participant routing comes from the bank-supplied NPS participant directory. Return/reversal and cancellation/recall use controlled provider paths and remain subject to maker/checker policy.

Bancro does not claim that generic XML created without the official profile is certified ISO 20022/NPS wire format.

## 6. POS / PTSA Integration

### 6.1 Architecture

Bancro manages merchant/terminal operational data and a certified-gateway boundary. The certified PTSA/acquirer gateway is responsible for the final provider-certified ISO 8583 packing, TCP framing, MAC/PIN/EMV processing, key exchange and proprietary/private-field rules.

Bancro stores operational metadata, provider references and hashes rather than sensitive cryptographic payloads.

### 6.2 POS lifecycle

1. Create merchant and settlement configuration.
2. Create/register terminal (TID, serial, merchant, PTSP/PTSA, terminal profile, MCC, location/geofence).
3. Configure primary/secondary route and active route (for example NIBSS/UPSL through the certified gateway contract).
4. Complete terminal/application certification evidence.
5. Terminal sends financial/advice/reversal/network requests through the configured adapter.
6. Bancro enforces idempotency/duplicate detection using terminal/STAN/RRN/type metadata.
7. `UNKNOWN` financial requests are not blindly replayed to another route.
8. Settlement/reconciliation batches aggregate merchant/day activity; actual merchant-credit/GL settlement remains dependent on bank-approved accounting semantics.

### 6.3 POS controls

Live transactions require an active merchant, active terminal, certified status and valid configured location/geofence checks. The system supports purchase/refund, advice, reversal, heartbeat/UAT and settlement/reconciliation preparation.

## 7. Cards and Card API

### 7.1 Responsibility split

Bancro is the orchestration/control plane for card products and lifecycle requests. The certified card processor, scheme, card-personalisation service and HSM remain responsible for PAN generation, PIN operations, cryptography, scheme connectivity and processor-specific authorisation services.

Bancro stores only masked/last-four PAN, opaque processor identifiers, non-secret profile data, audit hashes and lifecycle state.

### 7.2 Card lifecycle

The maker/checker lifecycle supports:

- ISSUE
- ACTIVATE
- BLOCK
- UNBLOCK
- HOTLIST
- REPLACE
- CLOSE
- PIN_REISSUE

A typical issue flow is:

1. Administrator configures a non-secret card processor profile, HSM profile aliases and card product.
2. Maker submits an ISSUE request for the eligible customer/account.
3. A different checker approves the request.
4. In simulator mode, Bancro creates a safe simulated processor result.
5. In live mode, the configured certified processor adapter performs issuance while HSM/processor systems own PAN/PIN/key material.
6. Bancro stores the opaque processor/card reference plus masked PAN/last four and records the activity trail.
7. Asynchronous processor events update non-financial card state idempotently.
8. Processor/scheme reconciliation compares external activity with Bancro evidence; Fineract remains authoritative for financial postings.

### 7.3 Card safety boundaries

Bancro rejects or avoids persisting:

- full PAN;
- CVV/CVC;
- PIN or PIN block;
- clear HSM/cryptographic keys;
- private keys or secret processor credentials in browser-editable configuration.

Live card functions require both processor and HSM live readiness flags plus HTTPS/secret-managed configuration. `UNKNOWN` processor outcomes must be reconciled before retry.

## 8. User creation and email delivery

User provisioning no longer depends on successful SMTP delivery.

- **Email temporary password to user** is now off by default on the Create User screen.
- When it is off, the administrator supplies the initial password directly.
- When it is on, Bancro still creates and commits the user even if SMTP delivery fails; the failure is logged as a warning for administrators.
- SMTP should be repaired separately before relying on automated credential emails.

The reported `jakarta.mail.NoSuchProviderException: smtp` therefore no longer blocks user creation.

Operations should still configure and test the SMTP provider used by the deployment. A user created while SMTP is unavailable should receive an administrator-set/reset temporary password through the bank's approved secure onboarding channel.

## 9. Password-change 404 fix

The administrator user route is `/appusers`. The Change Password flow previously navigated to `/users`, which belongs to a different/self-service route family and could land on the 404 screen. User-management navigation now returns to `/appusers` after password changes and deletes, and the related admin toolbar/role links use the same route.

## 10. Deployment and go-live checklist

### Teller

- User enabled
- User linked to staff
- Bancro Teller role/permissions assigned
- Teller and cashier assignment active for current business date/time
- Opening cash allocated if required
- Teller can see sidebar/toolbar/logout
- `/bancro/teller/session` returns session and drawer data
- Deposit/withdrawal/internal transfer tested
- Receipt and EOD tested

### NIBSS/NIP

- Official directory imported
- Certified gateway contract and HTTPS endpoints configured
- Credentials and TLS/mTLS secrets installed outside browser configuration
- Name enquiry, submit, timeout/UNKNOWN, TSQ and reversal certified
- Fee/accounting mapping approved
- Reconciliation/EOD tested

### POS

- Merchant/TID/terminal profile configured
- PTSA/acquirer gateway and route profiles configured
- Terminal/app certification completed
- Geolocation/geofence evidence completed
- Purchase/advice/reversal/network test cases passed
- Duplicate/UNKNOWN/failover behaviour verified
- Settlement/reconciliation mapping approved

### Cards

- Processor profile configured
- HSM profile and key aliases configured
- PCI/processor/scheme onboarding evidence recorded
- Card products/limits/channels approved
- Maker/checker lifecycle tested
- Processor webhook/event secret configured
- Issuance/lifecycle/reconciliation tested
- Live flags enabled only after formal sign-off

## 11. Files changed in this hotfix

### Frontend

- `src/app/teller-workstation/teller-workstation-routing.module.ts`
- `src/app/teller-workstation/teller-workstation.component.ts`
- `src/app/teller-workstation/teller-workstation.component.html`
- `src/app/teller-workstation/teller-workstation.component.scss`
- `src/app/core/http/error-handler.interceptor.ts`
- `src/app/users/create-user/create-user.component.ts`
- `src/app/users/create-user/create-user.component.html`
- `src/app/users/create-user/create-user.component.scss`
- `src/app/users/view-user/view-user.component.ts`
- `src/app/users/create-user/create-user.component.ts`
- `src/app/system/roles-and-permissions/roles-and-permissions.component.ts`
- `src/app/core/shell/toolbar/toolbar.component.html`

### Backend

- `fineract-provider/src/main/java/org/apache/fineract/useradministration/domain/JpaUserDomainService.java`

## 12. Build note

This artifact environment has no outbound access to download Gradle 8.6 and the frontend source package does not contain `node_modules`. Source-level changes were therefore prepared and inspected here, but the dependency-resolved Gradle and Angular production builds must run in the connected CI/deployment environment before production release.
