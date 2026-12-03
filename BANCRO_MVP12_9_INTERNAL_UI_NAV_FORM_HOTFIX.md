# Bancro MVP12.9 — Internal UI Navigation and Form Hotfix

This checkpoint is based directly on `bancro-service-banking-app_DORE_INTERNAL_UI_REFRESH_MVP12_8_FULL_SOURCE.zip` and keeps the existing login page/design unchanged.

## Fixed

### 1. Sidebar sections displayed headings but not usable menu links

The internal sidenav has been rebuilt as an explicit, scrollable grouped navigation instead of relying on the previous long mixed list/accordion layout.

Groups now include:

- Workspace — Home, Dashboard
- Customer Banking — Clients, Groups, Centers
- Branch & Payments — Teller Workstation, Teller Operations, Payments, Settlement & Reconciliation (permission-aware)
- Control & Administration — Accounting, Reports, Bancro Administration, Activity Trail, Users, Organization, Products, System, Templates, Settings
- Self Service — User Management, App Configuration

Every menu entry is a real Angular router anchor (`<a mat-list-item ...>`) with a full-row click target. The navigation body scrolls independently while the signed-in user/sign-out panel remains visible at the bottom.

The sidenav activity-history bootstrap is also null-safe so a missing `mifosXLocation` local-storage value cannot interrupt sidebar initialization.

### 2. Internal forms were squeezed/cropped after the Dore skin

Added authenticated-shell-only compatibility rules for legacy Angular Material/Flex Layout forms:

- route containers now use the available page width;
- form fields can shrink/grow correctly inside Flex Layout rows;
- Material's fixed form-field infix width is released inside the Bancro shell;
- selects, inputs and wrappers no longer overflow their grid/flex columns;
- horizontal stepper content is not clipped;
- mobile stepper padding is reduced;
- Create Client specifically uses the full route width.

These rules are scoped beneath `mifosx-shell`, so the login UI is not affected.

### 3. Top Home / Accounting / Reports / Admin links were not clickable

The authenticated toolbar now has explicit quick-navigation controls:

- Home — Angular `routerLink`
- Accounting — Angular `routerLink`
- Reports — Angular Material menu trigger
- Admin — Angular Material menu trigger

They use real anchor/button elements, explicit pointer events and a navigation-layer z-index rather than decorative/tab-only text, so the whole visible control is clickable.

## Login preservation

The login source hash was captured before and after this hotfix and is identical. No file under `src/app/login` was changed. The new form styling is scoped to the authenticated shell.

## Verification

Passed source smoke checks:

- Teller Workstation
- Banking Controls MVP6
- Financial Controls MVP7
- NIBSS/NIP MVP8
- NPS/ISO 20022 MVP9
- POS/PTSA MVP10
- Cards/HSM MVP11
- Settlement & Reconciliation MVP4
- Admin / Production Readiness MVP12
- Frontend dependency compatibility MVP12.3
- MVP12.9 navigation/form regression checks

A full Angular production build still requires the project's compatible Node/npm environment plus restored `node_modules`.
