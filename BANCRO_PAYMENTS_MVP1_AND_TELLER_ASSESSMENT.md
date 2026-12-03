# Bancro Payments MVP 1 and Teller Assessment

## Existing teller capability confirmed

Bancro already includes a teller/cashier subsystem. The current backend exposes teller creation/update/delete, cashier assignment, teller-to-cashier cash allocation, cashier-to-vault settlement, cashier transaction/summary views, teller transactions and teller journals. Allocation and settlement create GL entries between the configured Main Vault and Cash at Teller financial activity accounts.

The current Angular banking application already contains Teller / Cashier Management screens for tellers, cashiers, allocate cash, settle cash, transaction summaries and cashier details.

## Teller gaps to close for a production bank branch workstation

The present teller subsystem is primarily cash-position management. A later Teller Operations milestone should add a single branch workstation flow for customer cash deposit, cash withdrawal, branch transfer/payment initiation, transaction reference/receipt generation, maker-checker where configured, denomination/cash-drawer controls, reversals, end-of-day balancing and exception handling. Those customer operations should reuse the Bancro Payments transaction identity and reconciliation model rather than creating a second payment journal.

## MVP 1 delivered in this checkpoint

- Additive `Bancro Payments` REST API under `/v1/bancro/payments`.
- Universal payment instruction model with Bancro transaction reference.
- Idempotency-Key support.
- Payment states including CREATED, SUCCESS, FAILED, UNKNOWN and REVERSED.
- Neutral rail values for SIMULATOR, NIP, NPS, POS, CARD and INTERNAL.
- Provider SPI so future NIP/NPS/POS/card adapters do not enter the core accounting code.
- Simulator provider for Swagger/UI testing only.
- Payment attempt and status-history persistence.
- Additive Liquibase migration `0149_bancro_payments_foundation.xml`.
- New `READ_BANCRO_PAYMENT`, `CREATE_BANCRO_PAYMENT`, and `UPDATE_BANCRO_PAYMENT` permissions.
- Swagger example request and explicit warning that MVP 1 does not move customer funds.

## Frontend changes delivered

- New top-level `Payments` navigation item controlled by `READ_BANCRO_PAYMENT`.
- New Payments operations page to create simulator instructions, exercise idempotency, filter by rail/status, simulate SUCCESS/FAILED/UNKNOWN outcomes, and reverse successful simulator transactions.
- New top-level `Teller Operations` shortcut to the existing Teller / Cashier Management feature controlled by `READ_TELLER`.
- Existing teller screens and APIs remain unchanged.

## Planned backend changes after MVP 1

1. Teller Operations bridge: bind authenticated cashier/teller/office context to customer cash deposit and withdrawal transactions and record the common Bancro transaction reference.
2. NIP adapter: name enquiry, transfer, status query, reversal/requery and provider correlation fields.
3. NPS adapter: ISO 20022 message model and NIBSS sandbox/certification integration.
4. Transactional outbox/events for durable payment notifications and integration decoupling.
5. Settlement and reconciliation: switch vs Bancro vs GL matching and exceptions.
6. POS/acquiring adapter and ISO 8583 boundary.
7. Card processor adapter, card lifecycle and tokenized PAN references.
8. Disputes/chargebacks and operational case management.

## Planned frontend changes after MVP 1

1. Teller Workstation dashboard for currently assigned cashier with opening cash, current position and end-of-day balance.
2. Customer search + account selection directly inside teller deposit/withdrawal flows.
3. Cash deposit, cash withdrawal and branch transfer forms with printable transaction receipts.
4. Payment detail timeline showing internal status, rail/provider reference, retries/requery and reversal history.
5. NIBSS/NPS transfer screen with beneficiary name enquiry before authorization.
6. Reconciliation exception dashboard and operations filters.
7. POS/merchant and card-management screens as those backend adapters are introduced.

## Compatibility

This checkpoint is additive. Existing Bancro URLs, teller/cashier APIs, savings/loan/fixed-deposit APIs, authentication response, tenant header and existing frontend routes are not removed or renamed.
