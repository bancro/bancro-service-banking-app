# Bancro Frontend – Payments Operations MVP 5

Added a permission-controlled **Payments Operations** workspace. It surfaces production readiness, policy/limit/fee quotes, maker-checker approvals, alerts, disputes, payment integration inventory and outbox/webhook status without changing existing Payments, Teller Workstation or Settlement & Reconciliation routes.

The Teller Workstation now also exposes **Close teller day** after a physical cash count. The backend derives the system drawer from cashier transactions; a non-zero variance requires an explicit override and remains visible in the immutable closure record.

Live NIBSS/NPS, POS/acquiring, card-processor and HSM controls remain visibly safe-off until the certified provider packs and secrets are configured.
