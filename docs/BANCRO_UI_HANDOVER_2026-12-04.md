# Bancro UI handover - 4 December 2026

Work stopped on the user's explicit handover instruction from the Project update summary task. Continue in **Complete Bancro reports migration**, using `E:\Source\2026\bancro`. No further application changes or publication were made after that instruction. The test process already running was allowed to finish; its failures are recorded below.

## Release branches and current published state

- Frontend repository: `E:\Source\2026\bancro\bancro-service-banking-app`, branch `development`, local/published HEAD **e2d6fb94968137c63926e1c7faf22e8d67d20df2**. Vercel status **success** observed. Full compatibility CI is separate from deployment and remains unresolved.
- Backend repository: `E:\Source\2026\bancro\BancroCore.Api`, branch `bancro`, local/published HEAD **63e212b6b3300b3c9df1623af4292355e90e940a**. Build/deploy workflow **47430811320 succeeded**. Security/compatibility workflow **47430811489** was last observed running; do not assume success.
- The user requires **local builds/tests before any further push**, **progress screenshots of the running local UI**, and completion of the **entire approved interface checklist**. Preserve the existing prohibition on local executable application JAR/WAR builds. Do not change default tenancy or financial workflow rules.

## Published changes

- `470e836`: linked-ring Bancro logo, shell/customer side panel, icon customer tabs/actions, KYC Link party alignment, authenticated shell routes for Operations/Reconciliation. Actual login/customer screens were inspected before the browser connection dropped.
- `ebd2f28`: native Home, Dashboard, chart-widget wrappers, login/forced-password forms and all MFA buttons. Explicit widget loading/unavailable/retry states replace misleading missing values and duplicate report-error snackbars. **Missing dashboard report definitions remain unfixed.** Production build, 15 focused browser checks and 14 authenticator checks passed before publication.
- `e2d6fb9`: native Activity Trail layout and filters, matching all-date/filter-scoped totals, shared native pagination in **92 templates**, loan-product General sections/icon navigation/eight native tables, charge details and native Frequent Postings. Shared local-calendar Date control preserves business-date limits and configured API date formatting. Busy posting state blocks duplicate submission. Charge-confirmation dismissal safely performs no delete.
- `63e212b` backend: opt-in `GET /bancro/activity/summary?filtered=true` returns `{total,failed,teller,payments}` with the same filters/access boundaries as history. Legacy default today-only response remains available. Eleven focused JUnit checks passed. The frontend uses the new filtered contract and displays unavailable totals separately from zero.

## Checks for the published frontend group

- **29 focused Chrome checks passed**: activity service/rendering/paging, shared paginator server events and MatTableDataSource integration, report table paging, local date values/ranges, posting payload/duplicate-submit behavior, charge confirmation cancellation and conditional loan-product tables.
- After the final test-fixture names/whitespace cleanup, **six shared pagination/date checks passed again**.
- Application and spec TypeScript lint: **zero errors**; deprecation warnings remain.
- All **664 source HTML files passed HTMLHint**.
- Targeted changed styles passed after selector-order corrections.
- Final isolated production/offline-font build exited **0**. The staged isolated tree was compared with the publication tree: **7823d8e2e16ace4483182d9ffc47d62edbe526fc**. No unrelated drafts were included.
- Published UI groups **have not all been visually accepted**. The in-app browser transport closed before the native Home/Dashboard/MFA/records review. No running-local-UI screenshots were produced in this work segment. Do not describe the interface as complete or a perfect visual match.
- Earlier whole-project frontend CI failed with 377 failing tests out of 735 and 146 dependency audit findings. Batch 02 compatibility run **47428210978 failed**. Focused successes do not close these gates.

Evidence logs under `E:\Source\2026\bancro`: `ui-native-records-tests.log`, `ui-native-controls-final-tests.log`, `ui-native-records-lint.log`, `ui-native-records-spec-lint.log`, `ui-native-records-all-html.log`, `ui-native-records-styles-corrected.log`, `ui-release-03-final-build.log`, `activity-summary-junit.log`.

## Uncommitted Teller/sidebar draft - NOT READY TO PUBLISH

Latest application files changed after `e2d6fb9`:

- `src/app/core/shell/shell.component.html`: listen for collapsed-sidebar expansion requests.
- `src/app/core/shell/shell.component.ts`: hide duplicate breadcrumb/title on the custom Teller heading.
- `src/app/core/shell/sidenav/sidenav.component.html`: one navigation column with Home/Dashboard always visible and group children immediately below their toggle. Source comparison preserved every existing router destination and permission condition.
- `src/app/core/shell/sidenav/sidenav.component.scss`: new grouped navigation styling, compact state and footer.
- `src/app/core/shell/sidenav/sidenav.component.ts`: separate open group from current route, emit shell-expansion request, unsubscribe route events, recognize customer account and CBN routes.
- `src/app/core/shell/sidenav/sidenav.component.spec.ts`: three replacement integration checks.
- `src/app/teller-workstation/teller-workstation.component.html`: native heading, controls, cards, seven-column transaction table, button icons and setup link. Form-control names, existing click handlers and permission conditions were compared and preserved. Existing corrupt separator characters were replaced. Receipt display uses the approved wordmark; printed receipt generation was not reviewed.
- `src/app/teller-workstation/teller-workstation.component.scss`: new white/violet/pastel layout, responsive transaction/receipt, setup and cash-control sections.
- Untracked `src/app/teller-workstation/teller-workstation-native.spec.ts`: two real-template checks using stubbed read responses; no actual financial actions were executed.

**The five draft checks finished: 3 passed, 2 failed.** Do not publish until resolved:

1. Sidebar report-route check: expected the Loan Reports anchor to have `is-active`; assertion failed at `sidenav.component.spec.ts:42`. Angular warned that navigation was triggered outside its zone. Determine whether fixture stabilization or route-active behavior needs correction; no diagnosis/fix was completed.
2. Unavailable Teller drawer check: `.setup-card` was null when the test stub returned HTTP 409, causing a textContent error at `teller-workstation-native.spec.ts:37`. Investigate the setup response/fixture/rendering; no diagnosis/fix was completed.

Stylelint is also **not clean** for these drafts: one sidebar selector-order error and thirteen Teller selector-order errors remain. See `ui-native-teller-nav-styles.log`. The draft source compiled in Karma, but **no final production build or visual review** was run for this draft. Last test log: `ui-native-teller-nav-tests.log`. No test process from this draft remains running.

## Other preserved work

- Numerous earlier, unrelated SCSS formatting/compatibility edits remain uncommitted. Preserve them and use explicit release allowlists; do not broadly add/reset the worktree.
- Five product-currency specs, the loan-currency step correction, and `src/testing/{native-product-templates.ts,product-fixtures.ts}` remain from an earlier draft (16 focused checks previously passed). They were excluded from these UI releases.
- `scripts/check-bancro-activity-pagination.cjs` remains untracked; an earlier isolated run passed 24 checks.
- Backend `scripts/run-bancro-local.py` remains modified from earlier local validation work. No backend dashboard migration was written.
- Untracked `prepare-product-layout.mjs` is an intermediate transformation helper. **Do not rerun on already transformed markup or publish it.**
- Nested `validation/ui-release-01` is an isolated release worktree with copied dependencies and ignored build outputs. Its detached HEAD is `ebd2f28`, but its staged/source release snapshot matches `e2d6fb9`; its generated `.env.ts` is intentionally excluded. Do not publish `validation/` or dependency/build directories.
- Working-tree patch/status snapshots were saved at `E:\Source\2026\bancro\handover-frontend-worktree.patch`, `handover-backend-worktree.patch`, `handover-frontend-status.txt`, and `handover-backend-status.txt`. Untracked sources remain in place and are not included in Git diff patches.
- Root release allowlist/receipt: `ui-release-03-files.json` (124 files), `published-ui-native-records-commit.json`. `sync_published_commit.py` synchronizes exact connector-created commits while preserving unrelated drafts. Git CLI network was unavailable; GitHub connector tree/commit/ref calls were used with an expected-head lease.

## Remaining priorities

1. Resolve the uncommitted Teller/sidebar test and style failures, run a production build, start the local UI and capture the required progress screenshots before another publication.
2. Restore missing internal Dashboard report metadata: `Demand Vs Collection`, `Disbursal Vs Awaitingdisbursal`, and client/loan Day/Week/Month trends. Existing migration `0087_update_dashboard_table_reports.xml` updates/renames existing rows; it does not restore absent definitions. `0002_initial_data.xml` contains the original formulas. Any additive migration must preserve financial calculations, selected-office AND authenticated-office hierarchy, parameters, report permissions, idempotency and existing custom definitions. No `0182` migration was created here.
3. Verify live Activity totals/history/filter scope and the published record/form/pagination screens. Backend deployment success is not deployed data/visual acceptance.
4. Complete native Operations/Reconciliation layouts and data detail, customer/KYC workflows, product wizards, lists/tables/dialogs/forms and all remaining controls/functions. Every button/tab needs an icon, with readable labels and accessible states. Preserve approvals, joint mandates, evidence, balances and safe-off/provider restrictions.
5. Resolve full CI failures, deployed Client Listing PDF export, authentication/MFA and joint-account acceptance, and the complete master checklist.

Authoritative scope/checklists: `docs/BANCRO_INTERFACE_REDESIGN_REQUIREMENTS.md` (complaints UI-01 through UI-45), `docs/BANCRO_UI_ROLLOUT_CHECKLIST.md`, and backend `docs/BANCRO_MASTER_TASKS.md` (**106 validated / 10 open / 116 tracked** last published). The rollout checklist has detailed batch results but some top-level milestones intentionally remain open. Its Batch 03 publication checkbox predates publication; use the exact commit/deployment evidence above rather than assuming it is still unpublished.
