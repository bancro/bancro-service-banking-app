# Bancro Service Banking App — MVP7 Financial Controls

The Operations console now exposes the Bancro MVP7 financial-control workflows:

- institution / office / teller / cashier control profiles;
- branch business-day status, close and reopen;
- accounting GL mapping maker/checker queue;
- balanced fee/tax Fineract journal posting and reversal;
- teller variance supervisor approvals;
- branch close blocker visibility, including unresolved NIP funds.

Teller close no longer offers a client-side variance bypass. A non-zero variance requires a matching approved supervisor override that is consumed by the backend.

Fee journal UI wording deliberately distinguishes ledger posting from customer charging: the journal posts against an already-funded clearing GL and does not itself debit the customer.

Run `tools/bancro-financial-controls-mvp7-smoke.sh` as part of frontend source validation. A full Angular dependency-resolved build still requires the project `node_modules` tree/connected CI.
