# Bancro Service Banking App — MVP8 NIBSS/NIP Production Integration

Payments Operations now exposes:

- NIBSS mode and live readiness
- certified gateway health
- certification checklist with PASS/FAIL evidence notes
- recent provider-exchange operational metadata
- current approved NIP customer-fee debit ON/OFF state and Fineract Savings Charge ID
- maker/checker controls for `customerFeeDebitEnabled` and `customerFeeChargeId`

The customer fee debit switch is located at **Payments Operations → Accounting Mapping Maker / Checker**. A maker submits the change and a different authorized checker approves it. The frontend does not expose a direct bypass.

LIVE/CERTIFIED_GATEWAY still depends on the backend deployment configuration and official bank/certification material. SIMULATOR remains safe by default.
