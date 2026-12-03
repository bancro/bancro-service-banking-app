# Bancro Frontend - Settlement & Reconciliation MVP 4

Adds a permission-controlled **Settlement & Reconciliation** workspace.

The workspace provides:

- payment/settlement KPI summary
- settlement-batch list and drill-down
- NIP simulator batch generation
- NORMAL, AMOUNT_MISMATCH, UNMATCHED and DUPLICATE UAT scenarios
- one-click batch reconciliation
- line-level reference, amount, reconciliation and GL status
- open exception work queue
- audited exception acknowledgement
- settlement status visibility on the existing Bancro Payments grid

Exception acknowledgement is deliberately non-financial. The UI explicitly tells the operator that it does not change customer balances, provider payment outcomes or GL entries.
