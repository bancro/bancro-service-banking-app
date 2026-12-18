# Email actions, user welcome and delivery controls — 6 December 2026

This checkpoint supersedes the earlier pending email implementation statements. Checked items describe validated local scope. Publication receipts and current branch hashes are recorded in the workspace progress log; deployment remains the user's responsibility.

## Validated checklist

- [x] Saved Email templates preserve the existing Document/SMS storage ordinals. Loan approval, rejection and repayment rules pin the actual saved template on the server and reject unsupported placeholders or user-welcome templates.
- [x] All 9 local rule API checks passed, including draft creation, pinned content, activation, deactivation and persisted disabled state. The synthetic rule remains disabled.
- [x] User creation defaults to a welcome email with a backend-generated temporary password. Manual-password mode remains available. The bootstrapped, editable welcome template includes the username, temporary password, first-login change instruction and Powered by AppQuest Solutions; a bundled fallback remains available.
- [x] All 11 actual local welcome checks passed: synthetic account creation, one captured HTML email, branding and username, hashed password storage in m_appuser, mandatory first-login reset even with never-expire selected, blocked banking access before reset, successful own-password replacement and subsequent login, rejected old password and no duplicate welcome for rejected duplicate creation.
- [x] SMTP capture used only synthetic example.test recipients. Original local SMTP settings were restored and the synthetic user was soft-deleted. No external email was sent.
- [x] Library, editor and rule previews now share a sandboxed email preview that preserves inline layout and styling. Scripts, active content and remote resources are blocked. Desktop welcome and editor screenshots were inspected; preview placeholders contain no usable credentials.
- [x] Delivery history has backend paging, status filters, office scope and guarded retry through the audited UPDATE_EMAIL command. Retry retains the saved message and recipient, rejects non-failed rows, disabled campaigns, missing recipients, unresolved placeholders and payload edits. Repeated retry is rejected once queued. It does not send immediately.
- [x] All 11 local history/retry API checks passed. Browser verification confirmed populated rows, failed-only filtering, the retry confirmation popup and Cancel without changing either failed row. A real-module rendering regression covers the date formatter import that initially hid populated rows.
- [x] Backend compilation and 45 selected tests passed. Frontend production build, app/spec TypeScript, HTML/SCSS gates and 107 selected tests passed. No executable application JAR/WAR was built.
- [x] Existing source baselines and selected diffs were reviewed before application to the actual repositories. Only the deduplicated task manifests are selected; unrelated work is preserved.

## Remaining scope

- [ ] Real loan-event-to-queue-to-worker acceptance. Local batch-manager mode is disabled and the existing loopback worker guard remains enabled; unit tests and rule activation do not prove scheduler execution.
- [ ] External SMTP/provider and inbox acceptance, operational recovery for welcome-email send failures, and an immutable per-attempt SMTP timeline. Current history displays each queued message's current status; retries use the command audit.
- [ ] Remaining email-preview mobile interactions and self-service/customer provisioning browser submit, role/access and mobile acceptance. Shared form tests do not close OPEN-02.
- [ ] Continue OPEN-01/02/03/04/05/06/10/11. No whole-application or deployment sign-off is implied. Reports remain accepted.

## Configuration

Configure SMTP at **Operations → System → External Services → Email**. Configure loan-action templates at **Operations → Templates → Email rules** (`/#/templates/email-rules`). Create a rule, select its action and saved Email template, review it, then enable it with the appropriate permission. Editing a saved template does not silently replace an existing rule's pinned message: edit and save the rule to adopt the changed template.

Use **Email rules → Delivery history** (`/#/templates/email-deliveries`) to inspect queued messages. Sent to SMTP means server acceptance, not inbox delivery. Retry queues an eligible failed message for the next worker run.

The **Bancro user welcome (system)** template is used directly when creating a user with welcome email enabled, independently of loan rules. It supports `{{contactName}}`, `{{organisationName}}`, `{{username}}` and `{{temporaryPassword}}`. New users must replace the temporary password on first login.

## Evidence

Under E:/ChatGPT/Codex/ui-local-validation-20261204:

- `logs/user-welcome-local-results.json`: 11 actual local checks.
- `logs/email-rules-local-results.json`: 9 actual local checks.
- `logs/email-history-local-results.json`: 11 actual local checks.
- `logs/user-welcome-backend-results.json`: backend gate, 45 tests.
- `logs/user-welcome-ui-results.json`: six frontend gates, 107 tests.
- `screenshots/213-user-welcome-create.jpg` and `214-user-welcome-mobile.jpg`: administrator user creation.
- `screenshots/216-welcome-email-styled.jpg` and `217-welcome-editor-preview.jpg`: styled welcome preview and editor.
- `screenshots/218-email-delivery-history.jpg` and `219-email-retry-confirmation.jpg`: synthetic delivery records and confirmation.
- `publication-review-20261206-email-actions/`: reviewed candidate, source backups and publication receipts.

The earlier browser file-URL policy rejection was respected: screenshots use the existing application's saved-template preview. Synthetic queue fixtures were removed after image capture. Runtime credentials, temporary passwords and captured private payloads are excluded from publication.
