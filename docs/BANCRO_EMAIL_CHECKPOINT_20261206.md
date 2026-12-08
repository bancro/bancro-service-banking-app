# Email settings checkpoint — 6 December 2026

Later local implementation and validation supersede the pending email-rule and welcome-delivery statements below: see [Email actions and user welcome](BANCRO_EMAIL_ACTIONS_CHECKPOINT_20261206.md). The later checkpoint records styled previews, delivery/retry controls, current evidence and remaining acceptance; this earlier checklist is historical.

Scope: OPEN-01 / OPEN-10. This checkpoint covers SMTP configuration UI and External Services navigation. It does not establish actual email delivery or connect saved Templates to events.

## Validated checklist

- [x] External Services directory, Email overview and editor use shared page/card headings, native fields, outline icons and responsive layouts.
- [x] SMTP values are mapped by property name, independent of response order. String false does not enable TLS.
- [x] Stored passwords are never rendered or prefilled. Blank replacement preserves the stored secret; the server's XXXX placeholder is rejected as a replacement.
- [x] Save sends only changed fields, checks UPDATE_EXTERNALSERVICES / ALL_FUNCTIONS, blocks duplicate submissions and retains entries after an unconfirmed save.
- [x] Host, integer port (1–65535), sender email and required text validation passed. Browser rejected port 70000 and Cancel preserved the saved configuration.
- [x] Frontend production build, app/spec TypeScript, all HTML, all active SCSS and 24 focused tests passed (20 email tests plus 4 shell tests).
- [x] Desktop and 390 px browser checks passed; mobile document width equals 390 px. Password remained empty and masked in the editor.
- [ ] Actual SMTP save, authentication and message delivery acceptance. No server setting or credential was changed and no email was sent during this phase.
- [ ] Saved-template email type, action-to-template rules, recipient resolution, queue/deduplication and delivery/retry history.

## Where to configure email

Operations → System → External Services → Email → Edit settings.
Local route: http://127.0.0.1:14200/#/system/external-services/email

Use the sending provider's SMTP host, port, username/password, TLS requirements, sender email and sender name. Credentials belong only in the configuration UI, never in documentation, Git or templates. The local configuration screen is not proof of provider connectivity.

## How actions and templates should connect

Proposed administration screen: Operations → Communications → Email rules. This screen is not implemented.

Each rule would select a completed business action, an email-capable template, a recipient source and enabled/disabled state. For example, Loan approved → Loan approval notice → the related customer's verified email. A repayment receipt would use the successfully posted repayment and its customer. Payment confirmation must follow the maker-checker decision and successful processing, not merely the initial request.

The proposed worker renders the subject/body using allowed fields from that record, queues after a successful commit, prevents duplicate messages for the same event/rule and records provider acceptance/failure for retry. Inbox delivery must not be inferred solely from SMTP acceptance. Missing recipient addresses should be recorded rather than silently replaced.

Existing backend code already registers loan approval, rejection and repayment email campaign hooks and supports HTML email rendering. Those campaigns store their own message content. The saved Templates library currently exposes Document and SMS; Email is commented out in TemplateType. The new library-to-event connection therefore remains open.

## Evidence and limits

Workspace: E:/ChatGPT/Codex/ui-local-validation-20261204.

- screenshots/209-email-settings.jpg — final desktop overview with outline icons.
- screenshots/210-email-editor.jpg — final desktop editor.
- screenshots/211-email-editor-mobile.jpg — 390 px editor.
- screenshots/212-external-services.jpg — service directory.
- logs/email-browser-review.json — validation and Cancel evidence; realSavePerformed=false, outgoingMailSent=false.
- logs/email-validated-results.json — six valid gate results. Final build, HTML and tests are from email-final-results.json after correcting two unsupported icon names; unchanged TypeScript/spec/style checks are from email-local-results.json. The earlier failed icon-test result is retained for provenance.

No application JAR/WAR was built. Provider setup, production deployment, every administrative write and whole-application acceptance are not signed off by this checkpoint.
