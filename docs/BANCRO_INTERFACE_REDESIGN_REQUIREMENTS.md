# Bancro interface redesign: requirements and complaint register

Recorded 4 December 2026 (Africa/Lagos).

This is the detailed UI review register supporting the backend `docs/BANCRO_MASTER_TASKS.md`. It does not replace the master checklist or convert previously local acceptance into deployed acceptance.

## Design direction and review gate

- The latest selected visual reference is the exact Inviny image: https://cdn.dribbble.com/userupload/37336997/file/original-755f33f9567590df704c8a3b2318e271.png
- The user approved the Bancro dashboard mockup derived from that reference and explicitly approved its violet-and-pink linked-ring `bancro.` logo as the new Bancro logo. That direction is settled; detailed control previews precede the wider implementation.
- Original concept: https://dribbble.com/shots/17123952-Inviny-Finance-Dashboard-UI-Concept
- The user requested a modern banking interface, rejected the earlier generic image mockups, and requires review of the mockup before applying the wider redesign.
- Match the approved reference's typography, spacing, hierarchy, cards, panels, colours, icon treatment and control states. Build corresponding layouts for banking functions absent from the reference; review those layouts rather than omitting the functions.
- Every button must have an icon. Icon and text remain in one horizontal row, including disabled, busy, narrow-width and dialog states. Icon-only buttons need an accessible name.
- Tabs must have icons and clear labels. Move the customer identity/profile to a compact left panel on desktop and make customer actions visible. Avoid duplicated customer navigation.
- Keep global navigation consistent across routes. Use custom component styling where appropriate; Material appearance is not a requirement.
- An isolated coded review prototype contains Overview, Customer/KYC, Transactions, Reconciliation and Operations plus a coverage register. It uses sample data and does not call Bancro APIs. It is not a completed redesign of the entire application.
- Finebank was previously selected, but the exact shared Figma frame could not be inspected because browser access was declined. Do not claim it was reviewed. Findash supplies component-coverage ideas and Orbix supplies a transaction-table reference; these are supporting references rather than competing visual themes.

## Complaint register

"Recheck" means a historical complaint must remain covered during the redesign even if an earlier fix exists. "Open" means a current reported problem remains to be completed and verified. Completion requires evidence at the stated scope.

| ID | Complaint / requested outcome | Current validation status |
| --- | --- | --- |
| UI-01 | Missing side menu/sidebar and inconsistent application shell. | Open on Operations and Reconciliation; both routing modules currently bypass `Route.withShell`. Recheck other routes. |
| UI-02 | No visible logout/sign-out action. | Previously added; recheck its visibility and operation after redesign. |
| UI-03 | Top links and menus not clickable or difficult to discover. | Recheck every navigation target, active state and keyboard interaction. |
| UI-04 | Reports submenu missing. | Previously added; recheck all report categories and permission-aware links. |
| UI-05 | Audit/log screens inaccessible due to permissions. | Recheck READ_AUDIT, READ_BANCRO_ACTIVITY_TRAIL and menu visibility; preserve office scope. |
| UI-06 | CBN rendition permission absent from the default administrator. | Recheck READ_BANCRO_RENDITION and the rendition route. |
| UI-07 | Change-password action returns 404. | Recheck the native user action, response handling and resulting sign-in flow. |
| UI-08 | User creation blocked by an unconfigured SMTP server. | Earlier local import/provisioning fixes exist; recheck usable no-SMTP feedback and setup flow. |
| UI-09 | Login/API routing failed (including the earlier Vercel 405). | Routing was fixed and tunde signed in; retain default tenancy and verify no regression. Separate bancro administrator credential acceptance remains open. |
| UI-10 | MFA endpoint/enrollment errors; authenticator QR required; existing users verify, unenrolled users enroll; default-admin rule. | Local fixes/tests exist. Complete deployed enrollment, verification and recovery acceptance separately. |
| UI-11 | Icons and lettering unclear; overall interface not modern or polished. | Open for the complete approved component system. |
| UI-12 | Continue to Bancro button icon wrapped onto a separate line. | Earlier fix published with four real-template checks and fourteen behavior checks. Preserve alignment under the new button system. |
| UI-13 | Activity list needs proper paging. | Deployed acceptance passed at 4,230 records, including next/last, page size, status filtering, reset and keyboard detail selection. Preserve this behavior. |
| UI-14 | Activity timestamps broke rendering and paginator updates. | Native MySQL arrays and ISO formats normalized and deployed. Preserve formatting and invalid-date handling. |
| UI-15 | Activity summary cards show zero while history contains activity. | Open. Current cards use today's scope; uncommitted service/API/UI work aligns totals with filtered all-date history and distinguishes failure from zero. Not yet validated or deployed. |
| UI-16 | Dashboard shows 'Reporting meta-data entry not found' and blank financial figures/charts. | Open. HomeService still calls eight legacy dashboard table-report names; verify and repair the missing definitions/data requests. |
| UI-17 | Total Clients card and other summary cards must be accurate. | Client Listing showed 350 and dashboard client total uses native paged search. Recheck period, branch and permission scope for every card. |
| UI-18 | Settlement/Reconciliation missing side menu and adequate information. | Open. Add consistent shell, explicit batch/provider/Bancro references, gross/fees/net, matching, GL status and resolution history. |
| UI-19 | Reconciliation tables are empty without explanation. | Open. Distinguish loading, no matching records, failed requests and absent provider data; make filter scope clear. |
| UI-20 | Operations page missing side menu and coherent information hierarchy. | Open. Organise readiness, integrations, activation requests, controls, teller, risk, POS/cards/HSM and webhooks into clear sections. |
| UI-21 | Parties/KYC Link party button needs replacement/restyling; icon stacked above text. | Open for the approved prototype's consistent icon-and-label button, retaining form validation. |
| UI-22 | Customer profile is centred in an oversized banner; customer menu is poor. | Open. Desktop profile panel left, clear actions, usable customer navigation and compact metadata. |
| UI-23 | Customer tabs are crowded and lack icons. | Open. Group related sections without losing any customer, datatable or account action. |
| UI-24 | All buttons and all controls need the approved modern design. | Open across normal, hover, focus, selected, disabled, busy, read-only and invalid states. |
| UI-25 | Forms/record-linked data collection screens not showing or difficult to use. | Earlier native/local acceptance exists; preserve registration, fields, person/entity choice and record entry/edit/cancel. Recheck deployed behavior. |
| UI-26 | Wizards, steps, popups and validation are confusing. | Product walkthroughs were locally accepted. Recheck all five product types, required steps, review, retry, retained values and duplicate-submit behavior under the new interface. |
| UI-27 | Reports missing; remove Pentaho/file-based presentation; rename to Bancro reports. | All 48 replacements locally accepted; deployed catalogue and individual workflows remain separate acceptance. Preserve active replacement routes. |
| UI-28 | Reports need backend paging and CSV/PDF export; Excel/spreadsheet issues must be closed. | Local report/import acceptance exists. Keep all 13 original spreadsheet items and all 48 reports in the master tracker; do not replace their functional acceptance with screenshots. |
| UI-29 | Client Listing PDF export fails on the deployed environment. | Open. Failed export no longer hides the table; actual deployed PDF generation still needs resolution. |
| UI-30 | KYC/onboarding must cover joint, corporate, estate and minor customers, promoters, signatures and facial evidence. | Earlier screens/services exist. Map and verify every profile, party, evidence, preview, upload and permission state in the redesigned workspace. |
| UI-31 | Joint withdrawals require both parties' approval and separate document evidence. | Native/local acceptance exists; deployed workflow acceptance remains open. Keep staff review, signatory authentication, evidence and consent visibly distinct. |
| UI-32 | Fixed deposits need upfront interest, tenor top-ups, partial principal/interest liquidation and clear rate handling. | Preserve native/Bancro actions and validation. Include reconciliation/receipts/history and product-specific rates in interface coverage; confirm existing functional limits. |
| UI-33 | False blank/zero states and poor feedback on errors. | Open as a cross-cutting rule. Separate loading, legitimate zero, empty filters, denied access, unavailable data and recoverable errors. |
| UI-34 | Every Bancro function must remain available after the redesign. | Open. Build a route/component/action map and account for backend capabilities without an existing interface. No silent loss of dialogs, tabs, nested routes or dynamic forms. |
| UI-35 | Earlier generated mockups are below the requested modern standard. | Recorded. Use a coded, clickable prototype for review, inspect the rendered result and revise it before rollout. |
| UI-36 | Perfect clone / high visual fidelity. | Acceptance target. Verify against supplied approved reference frames with matching states/viewports. The single Inviny concept image does not specify every Bancro screen or interaction. |
| UI-37 | Slow deployments, unattended packaging/startup and merge/build status. | Existing operational work remains in the master tracker. UI review does not close release/CI tasks or authorise a local executable application JAR build. |
| UI-38 | Use the approved mockup's logo as the new Bancro logo. | Approved direction. Produce consistent vector, small-size and contrasting-background variants; apply to application header, login/MFA, favicon, receipts and report/export branding. Verify legibility and remove obsolete visible branding as each surface is migrated. |
| UI-39 | Remove the visible Material Design treatment; a palette change is insufficient. | Open across the application. Native controls and rebuilt layouts are implemented locally for Home, Dashboard widgets and MFA; verify the deployed result before extending the pattern. |
| UI-40 | Loan/product General detail pages are dense, poorly grouped and use old text-only tabs. | Open. Create readable sections for details, currency, terms, settings, interest recalculation and guarantees; preserve every value, limit, link and product action. |
| UI-41 | Existing Material pagination footers do not match the approved design. | Open. Introduce consistent accessible page-size, range, first/previous/next/last controls and preserve table/server-paging contracts. |
| UI-42 | Charge details are an oversized sparse label/value card with inconsistent Edit/Delete/Back actions. | Open. Use a compact detail layout, clear status/currency/amount hierarchy and icon actions with the existing permissions and deletion confirmation. |
| UI-43 | Frequent Postings form has weak hierarchy, oversized Material controls and text-only Cancel/Submit actions. | Open. Rebuild office/rule/currency/date/payment/reference fields and review/submission states using custom controls; retain journal validation and financial posting behavior. |
| UI-44 | Teller Workstation still has the old green banner and mismatched setup cards. | Open. Rebuild the header, mode/status indicators and readiness guidance. Preserve actual test/live mode and the staff-link/cashier/opening-cash prerequisites. |
| UI-45 | Sidebar grouping, empty space, duplicated navigation levels and inconsistent active states still need work. | Open. Review global navigation against the approved design across all route groups, collapsed/mobile views and permissions. |

## Whole-application scope

Source inventory on 4 December 2026 found **659 component HTML templates, 658 component TypeScript files and 34 routing files** under `src/app`. This is a static coverage baseline, not proof that every route is reachable or every backend function has an interface.

The scope includes:

- Login, forced password change, authenticator onboarding/verification/recovery, account menu and logout.
- Dashboard, notifications, search, profile, settings and configuration setup.
- Clients, groups, centres, family/address/identity data, KYC parties/evidence, notes, documents, linked datatables and customer actions.
- Loan accounts, savings, fixed and recurring deposits, shares, collateral, account transfers, collections and every product wizard.
- Teller, payments, maker-checker work queues, joint mandates/requests/consent, settlement and reconciliation.
- Accounting, chart of accounts, journals, rules, reports, CBN rendition, XBRL, audit and operational activity.
- Offices, staff, users, roles, permissions, jobs, integrations, financial controls, risk/disputes, POS/cards/HSM, activation and webhooks.
- Imports/templates/history/correction downloads, shared dialogs, dynamic forms, navigation and responsive states.

## Acceptance rules

- Review the coded mockup before applying the wider redesign.
- Use one token/component system: typography, spacing, colours, borders, panels, icons, buttons, inputs, selects, dates, uploads, switches, tabs, menus, tables, dialogs, drawers, alerts and feedback.
- Map every source route, page, dialog and available action to the new system; investigate any backend feature without a matching usable interface.
- Keep actual period/filter/office/permission scope visible and consistent between summaries and rows. Preserve backend paging and complete exports.
- Keep evidence, approval, financial and error semantics intact. Visual status must describe the actual resulting state.
- Verify populated, empty, invalid, loading, failure/retry, denied-access, disabled and narrow-screen variants. Support keyboard focus, labels and accessible icon-only actions.
- Compare the approved reference and implementation at agreed viewport sizes; fix visible spacing, font, colour, icon and alignment differences before signing off a screen.
- Validate complete workflows and required CI checks, then verify the deployed result. A successful source build or attractive mockup is not a completed deployed workflow.

## Implementation checklist

See [BANCRO_UI_ROLLOUT_CHECKLIST.md](BANCRO_UI_ROLLOUT_CHECKLIST.md) for the phased implementation and review status. Approval of the visual direction and logo does not mark the remaining functional complaints complete.

