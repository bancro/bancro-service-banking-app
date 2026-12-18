# Bancro MVP12.11 - Dore App-wide UI Refresh

This frontend checkpoint extends MVP12.10 and keeps the existing login implementation unchanged.

## Changes

- Rebuilt the authenticated side navigation to follow the supplied Dore two-level menu pattern:
  - icon/category rail for Workspace, Customer, Branch, Control and Self Service;
  - context-sensitive submenu panel;
  - active route markers and independently scrollable menus;
  - persistent signed-in user and sign-out panel.
- Added a visible expandable Reports submenu under Control & Administration with All, Client, Loan, Savings,
  Fund, Accounting and XBRL report routes.
- Reworked the authenticated toolbar toward the Dore header pattern: search/actions remain in the header and
  the Bancro brand is centered; the login page is not touched.
- Added app-wide Dore-style Angular Material dialog treatment:
  - modal header/body/footer separation;
  - polished backdrop, spacing, rounded surfaces and responsive widths;
  - consistent form controls, buttons, menu overlays and scrollbars;
  - improved dialogs that use the standard Angular Material dialog structure.
- Improved the Manage Data Tables Add/Edit Column dialog specifically so fields and checkbox options are
  compact, aligned and responsive instead of appearing as a tall technical form.
- Refined authenticated cards and separator tabs to match the supplied template visual language.
- Reworked Angular Material data tables to match the supplied Dore table reference with clean headers,
  generous row spacing, subtle separators, hover treatment, sort indicators and rounded paginator controls.
- Added an app-wide Dore/check-theme treatment for horizontal Angular Material wizards/steppers:
  - connected progress line;
  - circular active/completed states;
  - labels aligned consistently beneath the progress markers;
  - responsive horizontal overflow for long multi-step workflows.
- Added Dore-style dashboard summary cards for New Clients, Loans Disbursed, Amount Collected and Amount
  Disbursed. The cards use the existing Bancro/Fineract dashboard report APIs; no values are mocked.
- Hardened the dashboard against a missing activity-history local-storage value so the dashboard still renders
  for new users.
- Preserved MVP12.10 Node 24/26 engine and CI/lint changes, and aligned the legacy MVP12.3 dependency smoke guard with the Node 24/26 policy.

## Login

No files under `src/app/login` are changed by this checkpoint.
