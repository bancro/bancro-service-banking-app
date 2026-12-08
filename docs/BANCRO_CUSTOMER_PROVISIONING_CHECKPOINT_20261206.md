# Customer provisioning checkpoint — 6 December 2026

Scope: OPEN-02 standard customer sign-in lifecycle and selected role/office boundaries. Publication is held; all implementation stays isolated.

- [x] Server restricts customer sign-ins to active Self Service User roles and existing customer links within the acting administrator's office hierarchy. Checks run before create/update mutation.
- [x] Customer sign-in reads, changes and revocation enforce office scope. Self-service users without user-administration permission cannot change their customer links. Disabled roles no longer appear as selectable template roles.
- [x] Revocation clears customer links, allowing replacement access to be provisioned. Optional email can be cleared, matching the editor's optional label.
- [x] All 33 actual local checks passed: create, read, authentication, linked/unlinked customer access, staff-administration denial, relink denial, multi-customer update, email clearing, duplicate/missing-link and staff-role rejection, branch-operator read/edit/delete/create denials, revocation, invalidated login and replacement provisioning.
- [x] Backend compile and 21 focused tests passed. Frontend production build, app/spec TypeScript, all HTML and 35 selected UI tests passed. No executable application JAR/WAR was built.
- [x] In-app browser displayed the provisioned synthetic profile and linked customer. At 390 px the editor remained 390 px wide, showed disabled-role guidance and blocked Review; Cancel preserved the profile. Viewport reset. Images 226 and 227 captured.
- [x] All accessqa-prefixed synthetic users were revoked and customer links released. The synthetic operator role was removed. Original customer records were unchanged. Existing customer role was originally disabled with no permissions; its exact disabled state and empty permission set were restored after temporary local test fixtures. No external email or payment was sent.
- [ ] Intended customer role permissions and channel activation still require deployment configuration; this local fixture was not a permanent activation. Customer-app branding/publishing integration, exhaustive role/office combinations and large-queue acceptance remain open.

Evidence: logs/customer-provisioning-local-results.json, logs/customer-provisioning-backend-results.json, logs/customer-provisioning-ui-results.json, logs/customer-provisioning-fixtures.json, screenshots/226-customer-provisioned-profile.jpg, screenshots/227-customer-role-guidance-mobile.jpg. Backups: review-artifacts/customer-provisioning-before. Manifest: customer-provisioning-changed.json.

Early runs identified fixture issues: the existing role was disabled and had no permissions; generated credentials had to comply with the existing no-consecutive-repeat rule; staff-channel denial uses HTTP 401. These attempts were not marked as passing. The final sequence passed in full, including restoration.
