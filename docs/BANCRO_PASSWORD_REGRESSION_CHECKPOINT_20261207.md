# Password policy and regression checkpoint — 7 December 2026

- [x] Password requirements use native controls, shared headings/icons and a current/proposed review popup. Discard and review dismissal preserve the active policy.
- [x] 21 focused tests (17 policy, 4 shell), production build and app/spec/HTML/style gates pass. Permission, draft, pending, timeout and approval guards covered.
- [x] Desktop review and 390 px layout verified in the in-app browser; document width equals viewport width. API readback confirms all policies unchanged and policy 3 remains active. Images 330–332 captured.
- [x] Repaired 43 existing regression tests with explicit parent-route and resolved-data fixtures; 22 and 21 focused tests pass without suppressing templates/lifecycle.
- [x] Full frontend regression rerun completed: 1,863 executed, 1,592 pass, 271 fail (previously 321 failures). This is a measured baseline, not a complete regression pass.
- [ ] Remaining 271 frontend failures require diagnosis and repair.
- [ ] Remaining administration forms and independent workflow/approval execution remain open. Password-policy mutation was not performed.

Evidence: logs/password-policy-native-results.json, password-policy-readback.json, parent-route-regressions-results.json, resolved-route-regressions-results.json and frontend-full-regression-results.json. Work remains local and unpublished. No application JAR/WAR built.
