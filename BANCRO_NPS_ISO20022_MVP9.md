# Bancro Service Banking App — MVP9 NPS / ISO 20022 Payments Integration

The service-banking application now treats NPS as a separate payment rail alongside NIP.

Payments provides NPS participant selection, ISO 20022 credit-transfer preview, NPS submission/requery, return/reversal and cancellation actions while protecting transactions that own a core debit for originating-channel handling.

Teller Workstation supports NPS external transfers, bank-supplied participant selection, beneficiary-name capture, staged NPS return/cancellation controls, and rail-aware receipt/activity display.

Payments Operations provides NPS mode/readiness, gateway health, certification case tracking, official participant-directory import, recent provider exchange metadata, ISO message IDs/hashes, and the approved NPS customer-fee debit state.

The NPS customer fee switch remains **Payments Operations → Accounting Mapping Maker / Checker**, using rail `NPS`, `customerFeeDebitEnabled=true`, a bank-approved Fineract `customerFeeChargeId`, approved accounting mappings, and a different authorized checker.

Branch Business Day displays unresolved NPS funds separately from NIP, and Reconciliation can generate NIP or NPS simulator batches independently.

The UI does not claim that a generated preview has passed the official NPS XSD/profile. Production activation remains backend/deployment controlled and safe-off until the bank completes official NPS onboarding and certification.
