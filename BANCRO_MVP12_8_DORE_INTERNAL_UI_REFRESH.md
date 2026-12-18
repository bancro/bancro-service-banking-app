# Bancro MVP12.8 — Internal UI Refresh

This checkpoint is based on **MVP12.7** and applies the visual language of the user-supplied Dore HTML template to the authenticated Bancro application while preserving the existing Bancro login design.

## Scope

- The **login module is intentionally unchanged**. All files under `src/app/login` were hash-checked before and after the refresh and are identical.
- The supplied Dore template is used as a **design reference** for spacing, card treatment, navigation hierarchy, top-bar behavior, soft surfaces and compact information density. Its Bootstrap/jQuery runtime is not injected into the Angular application, avoiding conflicts with Angular Material and the existing Bancro component stack.
- The authenticated application shell now has a cleaner sticky toolbar, Dore-inspired light application canvas, refreshed breadcrumb treatment, stronger content framing, and responsive navigation.
- The sidebar now has clearer active states, softer grouped navigation, improved compact behavior, a persistent signed-in user panel and a **visible Sign out action**.
- The top bar now shows the signed-in user and office and keeps Sign Out available in the account menu.
- Global authenticated-only styling has been added in `src/assets/styles/bancro-internal-dore.scss` for cards, form fields, buttons, tables, tabs, dividers, pagination and typography. It is scoped beneath `mifosx-shell`, so it does not restyle the login screen.
- The Home screen is now a proper internal landing page with Bancro-branded welcome panel, office context, activity search and permission-aware common tasks.
- The Teller Workstation has been substantially reorganized and simplified:
  - primary customer transaction flow appears before administrative drawer controls;
  - transaction form uses numbered, plain-language sections;
  - source/destination account confirmation is visually clearer;
  - interbank test mode is presented as a concise status instead of raw integration messaging;
  - the transaction card uses the full workspace when no receipt is open;
  - receipt display, recent transactions, shift status, cash summary, drawer balance, approvals, vault cash and EOD activity have distinct visual hierarchy;
  - technical maker-checker terminology is replaced in the main UI with user-oriented approval language while backend permissions and flows are unchanged;
  - mobile/tablet layouts are improved.
- The Font Awesome `print` icon registration has been completed because the Teller receipt already uses it.

## Preserved MVP12.7 behavior

This refresh retains the MVP12.7 teller/user-provisioning fixes, including teller shell/sidebar/logout access, permission-aware teller behavior, friendly cashier-session setup messaging, non-blocking SMTP provisioning behavior, and corrected admin password-change routing.

## Verification

The existing frontend source smoke suites pass for:

- Teller Workstation
- MVP12 Administration / Production Readiness
- Banking Controls MVP6
- Cards / HSM MVP11
- Financial Controls MVP7
- Frontend dependency compatibility MVP12.3
- NIBSS / NIP MVP8
- NPS / ISO 20022 MVP9
- POS / PTSA MVP10
- Reconciliation MVP4

Modified TypeScript files were also syntax-transpiled successfully. A dependency-resolved Angular production build was not executed in this sandbox because the checkpoint does not include `node_modules` and the runtime has no prepared npm dependency cache.
