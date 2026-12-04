# Bancro UI rollout checklist

Recorded 4 December 2026 (Africa/Lagos).

This checklist implements the approved Inviny-inspired Bancro dashboard direction. It supports `BANCRO_INTERFACE_REDESIGN_REQUIREMENTS.md` and the backend `docs/BANCRO_MASTER_TASKS.md`. A checked design decision is not evidence of an implemented, merged or deployed feature.

## Decisions and review artifacts

- [x] Main dashboard visual direction approved by the user.
- [x] Violet-and-pink linked-ring `bancro.` logo approved as the new Bancro identity.
- [x] Record all earlier interface complaints, functional constraints and complete-application scope in the requirements register.
- [x] Prepare a standalone sample-data review prototype covering dashboard, customers/KYC, transactions, reconciliation and operations. Static render checks passed; live-browser acceptance and a hosted preview remain outstanding.
- [x] Generate component review boards for forms/actions and navigation/records/feedback. These are design previews, not screenshots of implemented production controls.
- [ ] Resolve any detailed control feedback before rolling that component out broadly.

## 1. Brand and shared foundation

- [ ] Produce the approved logo as clean vector assets, including full wordmark, compact mark, favicon and contrasting-background variants. Inspect small-size legibility before replacing production assets.
- [ ] Define shared typography, colour, spacing, border, radius, shadow, icon and motion tokens from the approved dashboard and control boards.
- [ ] Implement buttons with icons and labels in one horizontal row; include primary, secondary, quiet, destructive, disabled and busy states. Give icon-only actions accessible names.
- [ ] Implement labelled inputs, searchable selects, date/range pickers, currency/amount fields, checkboxes, radio groups, switches, textareas and uploads. Cover validation, help, focus, read-only and disabled states.
- [ ] Implement icon tabs, breadcrumbs, menus, lists, tables, pagination, dialogs, drawers, alerts, toasts and loading/empty/error states.
- [ ] Make the application shell consistent: visible sidebar, active links, search, notifications, user menu and logout. Restore shell routing on Operations and Reconciliation.

## 2. First integrated release: dashboard and customers

- [ ] Apply the approved dashboard layout and new branding to the actual frontend.
- [ ] Fix missing dashboard report metadata at its source; verify all summary values and chart series against real responses, including period and office scope.
- [ ] Move customer identity to a compact left panel; make customer actions visible and usable on smaller screens.
- [ ] Replace crowded customer navigation with labelled icon tabs, preserving every existing section, datatable and action.
- [ ] Restyle Link party, Continue to Bancro, View signature and all related actions with the shared controls.
- [ ] Verify individual, joint, corporate, estate and minor KYC parties, promoters, documents, facial capture and signature evidence.
- [ ] Verify the complete dashboard and customer workflows in a browser and on the deployed build.

## 3. Operational workspaces and reported defects

- [ ] Align Activity Trail summaries with the applied filters and scope; show unavailable data separately from legitimate zero. Preserve the previously deployed backend pagination fix.
- [ ] Redesign Activity Trail filters, table, page controls and detail drawer; verify date/time, keyboard access and full-result exports.
- [ ] Redesign Settlement & Reconciliation with batch totals, payment/provider references, core debit and GL links, fees, match status, exceptions, notes and clear scope.
- [ ] Redesign Operations into readable sections for readiness, integrations, activation, financial controls, teller, risk/disputes, POS/cards/HSM and webhooks. Preserve actual simulator and safe-off states.
- [ ] Verify payment and approval queues, teller operations, joint mandates, two-signatory withdrawals and separate evidence/consent states.

## 4. Complete functional coverage

- [ ] Produce a route, dialog, dynamic-form and action inventory using the source baseline of 659 component templates; map each item to a migrated component and workflow acceptance result.
- [ ] Migrate clients, groups, centres, linked records and all customer data/actions.
- [ ] Migrate loans, savings, fixed/recurring deposits, shares, collateral, transfers and collections, including every product wizard.
- [ ] Preserve fixed-deposit top-ups, upfront interest, permitted liquidation actions, rates, receipts, reconciliation and history.
- [ ] Migrate accounting, chart of accounts, journals, rules and financial reports.
- [ ] Preserve all 48 Bancro report replacements, backend paging and CSV/PDF exports; verify deployed report catalogue and Client Listing PDF generation. Retain the original 13 spreadsheet issue checks.
- [ ] Migrate CBN rendition, XBRL, audit and operational activity with correct permissions and office scope.
- [ ] Migrate offices, staff, users, roles, permissions, jobs, imports, settings and all remaining administration screens.
- [ ] Apply new branding and controls to login, password change, authenticator enrollment/verification/recovery, receipts and export/report surfaces.
- [ ] Complete outstanding deployed authentication, MFA, no-SMTP provisioning and joint-account acceptance from the master tracker.

## 5. Verification and release

- [ ] Compare implemented pages with the approved visuals at matched desktop widths; verify responsive layouts separately.
- [ ] Check normal, selected, focus, disabled, busy, invalid, populated, empty, denied-access and failure/retry states. Verify keyboard operation, labels and contrast.
- [ ] Run meaningful component/integration checks and required repository CI checks. Resolve failures without disabling gates.
- [ ] Review the final diff, merge verified changes into frontend `development` and any required backend changes into `bancro`, then check deployment status.
- [ ] Verify deployed critical workflows, page counts and export results; update the master tracker with evidence and a completion summary after each closed task.

## Planning estimate

Allow roughly **1–2 working days for the first integrated dashboard/customer slice**, followed by **3–5 working weeks for the complete interface programme**, assuming access to the required environments and prompt design feedback. This is a preliminary planning range based on the current source inventory, not a commitment or a measured effort estimate for every workflow. Refine it after the shared controls and first slice are verified. Existing functional defects, deployment access and report/authentication acceptance can affect the schedule.

No full application redesign, new production branding rollout, merge or deployment is claimed complete by this document.

## Batch 01: brand, shell and customer workspace

These checkmarks describe source implementation and local checks; deployed acceptance is a separate item below.

- [x] Add light/dark wordmarks and a compact linked-ring SVG mark; wire the header, sidebar, login, browser icon and application manifest to the new identity.
- [x] Add shared violet/neutral tokens and common button, form-focus, tab, table, pagination and overlay styling. Retain the existing form-layout compatibility rules.
- [x] Replace the wide two-column navigation with a compact labelled sidebar and preserve section links, permission rules, account controls and collapse behavior.
- [x] Route Operations and Reconciliation through the authenticated application shell; remove the duplicate Activity Trail menu entry.
- [x] Move the customer profile beside the working area on wide screens; stack it on smaller screens and expose a labelled customer actions button.
- [x] Add icons to customer tabs, dynamic datatable tabs, customer actions, signature and KYC evidence controls. Keep every existing action and permission condition.
- [x] Give Link party an explicit inline icon/label wrapper; keep required-client, busy and read-only permission safeguards.
- [x] Pass seven focused Chrome tests, application/spec TypeScript checks, eight-template HTML checks and eight changed stylesheet checks. The production-configured offline-font build passed on the isolated release snapshot, including the final typography change.
- [x] Compare the isolated release Git tree with the prepared publication tree; keep unrelated unfinished fixes outside Batch 01.
- [ ] Publish to frontend `development` and inspect the deployed customer page, side menus and small-screen layout.
- [ ] Complete branding on receipts, report/export documents and mobile install icons; complete visual comparison and the remaining shared-control/workflow states.

The user authorised incremental deployments during the rollout and confirmed frontend `development` / backend `bancro` as the release branches.
