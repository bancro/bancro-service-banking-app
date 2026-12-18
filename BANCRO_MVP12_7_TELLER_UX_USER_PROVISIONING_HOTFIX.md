# Bancro MVP12.7 — Teller UX & User Provisioning Hotfix

## Fixed

- Teller Workstation now runs inside the standard authenticated Bancro shell, restoring the sidebar, toolbar and logout.
- Existing login page is unchanged.
- Raw teller-session 409 errors are replaced by a business-friendly "cash drawer not ready" state with staff-link/cashier-assignment/opening-cash guidance.
- Teller background control/payment calls are permission-aware, preventing repeated permission-denied messages for modules the user cannot read.
- Teller screen wording is simplified; provider/simulator technical detail is reduced and the idempotency key is generated silently by the UI.
- User creation no longer fails when SMTP delivery fails. User persistence succeeds and email failure is logged as a warning.
- "Email temporary password to user" defaults off so administrators can create users while SMTP is unavailable.
- Password change/admin user navigation now returns to `/appusers` instead of the invalid `/users` path that caused 404.
- Related admin toolbar/role-management user links are aligned to `/appusers`.
- Added `BANCRO_CHANNELS_TELLER_AND_INTEGRATION_OPERATIONS_GUIDE.md` and standalone Word documentation covering Cards, NIBSS/NIP, NPS, POS/PTSA and Teller operations.

## Validation

Passed source-smoke suites:

- Teller Workstation
- Banking Controls MVP6
- NIBSS/NIP MVP8
- POS/PTSA MVP10
- Cards/HSM MVP11
- Admin/Production Readiness MVP12
- MySQL permission seed MVP12.6
- Applicable frontend teller/admin/POS/cards smoke suites

Dependency-resolved Gradle/Angular builds remain connected-CI tasks because this artifact environment cannot download Gradle and the frontend package has no `node_modules`.
