# Agent guide: web system testing

This is the executable companion to the RentTrace web system test plan. The numbered cases below are the test inventory. They describe intended behaviour, not previous test results. Use the current repository code and feature documents to resolve changes since this document was written; record discrepancies instead of silently changing the expected result.

## How an agent should run this plan

1. Read the repository instructions, relevant feature documents and this entire guide. Identify the environment, current revision, available browser sessions and test data before acting. Use the existing running services when available; do not interrupt another person's work or overwrite uncommitted changes.
2. Establish that the target is a dedicated non-production environment and that accounts, properties, emails and other fixtures are explicitly designated for testing before changing them. If that cannot be established, execute independent read-only checks and mark affected cases blocked. Use the user's authorization and applicable tool policies for any consequential action.
3. Prepare separate role sessions for T1, T2, L1, L2, A1 and S1 as described below. Use the available browser automation, and use test-only fixtures and a controlled mail destination for cases that send messages. Never record passwords, tokens, personal email addresses or sensitive data in the test report. Do not change real account permissions, delete data, revoke sessions or send real emails as a test.
4. Run the prerequisite path and then the applicable cases in order. Preserve the case IDs. Follow each case's steps through the interface and compare the observed outcome to every expected result; code inspection or a passing API test is not proof of a browser interaction. For negative cases, verify that the attempted action had no unintended effect.
5. Keep a separate results file for each run, for example `docs/testing/results/YYYY-MM-DD-web-system-test.md`. For every case record ID, Pass/Fail/Blocked/Not run, observed result, evidence or defect reference, role and environment. Capture screenshots or logs only when useful and redact sensitive data. Clearly identify partial checks; never turn missing prerequisites into passes.
6. Fix defects only when the user has authorized fixes. Preserve a concise reproduction, test the fix and relevant regressions, and update the affected feature document. Do not silently expand the test scope or claim untested cases pass.
7. Report the tested build, role coverage, case counts by result, defects and all remaining gaps. Cases requiring external Google sign-in, real delivery, MFA, expiring links, pagination or concurrent actors may need additional test-only setup; mark them blocked if it is unavailable.

### Results template

```markdown
# Web system test run - YYYY-MM-DD

Environment: ...
Build / commit: ...
Tester / browser: ...
Test fixture references (no secrets): ...

| Case    | Result  | Observed outcome | Evidence / defect |
| ------- | ------- | ---------------- | ----------------- |
| AUTH-01 | Not run | ...              | ...               |

Summary: ...
Blocked or untested: ...
```

---

# RentTrace web application | System test plan

Version: 1.0 | 30 November 2026 | Status: ready for execution, not executed

## Purpose and scope

Test the current web application end to end for visitors, tenants, landlords, regular administrators and super administrators. The expected results describe intended behaviour derived from the current feature documents and routes; they are not a claim that the cases passed. Record each result and any defect. API-only features and future ideas are not required to have a web screen.

## Before you start

1. Use a dedicated non-production environment with the web and API running, database migrations and seed data applied, working storage, and a controlled test email inbox or mail catcher. Record environment/build and date. Never use real personal accounts or production data.
2. Set up separate browser profiles (or different browsers/private windows) for T1 and T2 (verified tenants), L1 and L2 (landlords), A1 (regular admin with relevant permissions), and S1 (super admin). Keep at least T1, L1 and S1 signed in simultaneously. Use unique test emails; permission and identity rules depend on the exact account.
3. Prepare P1 owned by L1 with U1 (public, vacant, weekly rent) and a second unit, plus P2 owned by L2. Have a T1 tenancy on U1 and a second test tenancy or unit for destructive/lifecycle cases. Prepare one provider linked to P1, PDF/JPEG/PNG sample files, an oversized/invalid file and an unverified email account. Note record IDs and dates.
4. Some cases intentionally send email, revoke access, change permissions, delete test data or alter tenancy records. Use disposable fixtures and a test mail destination; restore or recreate fixtures before dependent cases. If a service, role, feature flag or fixture is unavailable, mark Blocked with the reason; do not treat an unattempted case as Pass.
5. For every case record Pass / Fail / Blocked / Not run, actual result, tester/date, evidence and defect ID. Confirm API responses through the user experience; use developer tools only when a case explicitly calls for a direct access check.
6. Execute the dependency path first: authentication -> property and listing -> contact -> invitation and tenancy -> terms, maintenance, papers and reviews. Run negative/destructive variants on separate fixtures. Review all cases applicable to each role rather than only the happy path.

## Execution record

Environment / URL: __________________ Build / commit: __________________ Date: __________
Tester(s): __________________ Browser / device: __________________ Test data reference: __________________
Case result convention: PASS = expected result observed; FAIL = actual differs; BLOCKED = prerequisite unavailable; NOT RUN = not attempted. Record issue IDs and evidence outside this document or in a test tracker.

## A. Common access, identity and account

### AUTH-01 | Visitor access and protected routes | Visitor

Steps: 1. Open the home and rental browse pages while signed out. 2. Open /tenant, /landlord and /admin directly. 3. Return to sign-in.
Expected: Public pages open; protected areas require sign-in or deny access according to the route guard. Private data is not visible.

### AUTH-02 | Email registration and verification | New tenant, new landlord

Steps: 1. Sign up with a unique test address, valid names, password and tenant role. 2. Open the verification email and follow its link. 3. Sign in. 4. Repeat with a separate landlord account.
Expected: Verification is required and the correct role's home opens after sign-in. The verification link behaves as single-use; invalid or expired links show a clear result.

### AUTH-03 | Registration validation and resend | Visitor

Steps: 1. Try missing fields, malformed email and weak password. 2. Submit an unverified test account and request another verification message. 3. Inspect the test inbox.
Expected: Field errors identify the problem; the account is not treated as verified before verification. The resend path provides a safe response without disclosing account existence.

### AUTH-04 | Password and Google sign-in | Tenant, landlord

Steps: 1. Sign in as each role using valid credentials and check the landing page. 2. Try an invalid password. 3. If Google is configured, sign in with a dedicated Google test identity and complete onboarding when prompted.
Expected: Valid users reach their role area; invalid credentials are refused. Google onboarding collects required name and role and does not permit choosing an admin role. Mark Google Blocked if the test provider is not configured.

### AUTH-05 | Forgot and reset password | Tenant

Steps: 1. Request a reset for T1 and open the test email link. 2. Submit a weak password, then a valid new one. 3. Reuse the link and try old and new passwords. 4. Repeat the request with a nonexistent address.
Expected: Weak password is rejected; the valid reset succeeds and the link cannot be reused. Old password fails and new password succeeds. Responses do not reveal whether an email exists.

### AUTH-06 | Admin two-step and recovery | Admin

Steps: 1. With a disposable admin requiring MFA, sign in and set up an authenticator. 2. Save the displayed one-time backup codes in the test vault. 3. Sign out and sign in using an authenticator code; test an invalid code and an unused backup code in a new session.
Expected: The protected area opens only after required verification; invalid codes fail and a used backup code cannot be reused. Follow the configured super-admin policy rather than assuming MFA is always mandatory for S1.

### AUTH-07 | Profile, photo and password | Tenant, landlord

Steps: 1. Open Account and edit name and phone. 2. Choose a JPEG/PNG profile image, preview then cancel; repeat and save. 3. Remove the image and save. 4. Change password with the required current credentials on a disposable account.
Expected: Cancel does not persist; saved profile and avatar refresh correctly; removal restores the fallback. Email is not editable. Password validation and optional sign-out of other sessions work.

### AUTH-08 | Sessions, logout and expiry | All roles

Steps: 1. Sign in to the same disposable account in two profiles. 2. Sign out in one profile. 3. In a separate run revoke/expire a session or select sign-out-other-devices during password change. 4. Open a protected page in the affected session.
Expected: The signed-out or revoked session cannot access protected data and sees an appropriate sign-in/session-ended prompt; unrelated valid sessions behave according to the selected action.

### AUTH-09 | Role and ownership boundaries | Tenant, landlord, regular admin

Steps: 1. As T1 try another tenant's tenancy URL. 2. As L1 open P2 owned only by L2. 3. As tenant or landlord open an admin URL. 4. As A1 open a feature beyond its assigned permission.
Expected: Another party's private record is not disclosed; unauthorized routes/actions are denied or hidden as appropriate. Direct requests must not bypass server authorization.

## B. Rental browsing and contact requests

### LIST-01 | Browse and filter public rentals | Visitor

Steps: 1. Open Browse rentals. 2. Search a known suburb or property and apply state, suburb, type and rent filters. 3. Change sort and move to the next page if enough records exist; clear filters.
Expected: Matching public available listings appear, filtering and sort are consistent, pagination retains filters, and an empty result has a usable recovery path.

### LIST-02 | Listing detail and availability | Visitor

Steps: 1. Open P1's public listing. 2. Check gallery, details and available units. 3. On a separate fixture mark a unit occupied/unavailable or hide it, then refresh the listing.
Expected: Only eligible public vacant/partially occupied units and appropriate photos/rent appear. Contact details remain private before an accepted request.

### CONTACT-01 | Tenant sends request | T1

Steps: 1. On a public listing choose Request contact, optionally select an available unit and enter a message. 2. Review the contact-sharing explanation and submit. 3. Open Contact requests.
Expected: A pending request appears with the chosen listing/unit and message. The landlord is notified; neither party sees the other's private contact details yet.

### CONTACT-02 | Accept and revoke | L1, T1

Steps: 1. As L1 open Contact requests and accept the pending request. 2. Refresh as T1 and L1. 3. As L1 revoke the accepted request and refresh both views.
Expected: On acceptance each side sees the other party's permitted contact information; after revocation it is no longer shown and the new status is visible.

### CONTACT-03 | Decline, cancel and validation | L1, T1

Steps: 1. Send another request on a disposable property and decline it as L1. 2. Send a new pending request and cancel as T1. 3. Try empty/overlong messages and a duplicate open request.
Expected: Declined and cancelled states appear to the appropriate parties, contact information stays hidden and invalid/duplicate requests are rejected without creating another open request.

## C. Landlord properties, units and providers

### PROP-01 | Create and edit property | L1

Steps: 1. Open Properties > New property. 2. Enter required address and type, description and private notes; save. 3. Edit a field and reopen the property.
Expected: The property appears in L1's directory with saved values. L2 cannot access it; private notes are not shown on the public listing or to tenants.

### PROP-02 | Directory search, status and pagination | L1

Steps: 1. Search by a known property/address and apply a status. 2. Navigate pages if available; clear filters. 3. Open a row and use Back.
Expected: Results and counts match the filters, page links work, and a row opens the correct property without page-wide horizontal overflow.

### PROP-03 | Units, rent and occupancy | L1

Steps: 1. Add a test unit with type, capacity, advertised rent and public visibility. 2. Edit its details. 3. Change occupancy on a spare unit. 4. Try making a unit with an active tenancy manually vacant.
Expected: Unit values persist; allowed occupancy changes are shown. The active-tenancy restriction is enforced with a clear error, and existing tenancy rent is not silently changed by advertised rent edits.

### PROP-04 | Property and unit files | L1

Steps: 1. Add valid property and unit photos and a PDF using the relevant file controls. 2. Open each file; change cover/order where offered. 3. Try an invalid type or oversized upload and remove a disposable file.
Expected: Files are associated with the correct property/unit, allowed images and documents open, invalid uploads are rejected, and removed files no longer appear.

### PROP-05 | Listing publication | L1

Steps: 1. On an active test property with a public available unit, change listing status to available. 2. Open its public page. 3. Hide the listing or remove availability and refresh public results.
Expected: The listing appears only while eligible; unavailable inventory does not appear as available. The interface explains unmet requirements.

### PROV-01 | Provider directory and details | L1

Steps: 1. Create a disposable tradesperson with contact information and trade. 2. Search/filter the directory and edit the provider. 3. Open its detail.
Expected: The provider is found with saved details and is scoped to L1. Invalid contact details or required fields show useful errors.

### PROV-02 | Link, prefer and unlink provider | L1, T1

Steps: 1. On P1 link a saved provider, mark preferred and add private contract notes if available. 2. As T1 open the tenancy's tradespeople. 3. As L1 unlink the provider and check the directory again.
Expected: The tenant sees permitted provider contact details but not private notes. Unlinking removes only the property link; the provider remains in the landlord's directory.

## D. Tenancies, invitations and rent terms

### TEN-01 | Create draft tenancy | L1

Steps: 1. Open Tenancies > New tenancy or New tenancy from P1. 2. Select property/unit, dates, rent/frequency and bond; save. 3. Reopen the new record.
Expected: A draft tenancy with the selected unit and terms appears. Unit rent may prefill the form; missing or invalid dates/amounts are rejected.

### TEN-02 | Invite and accept tenant | L1, T1

Steps: 1. On a draft test tenancy invite T1's verified email. 2. Open the invitation in T1's tenancy list or the test email. 3. Accept and return to L1's tenancy page.
Expected: T1 joins the correct tenancy and appears in the tenant list; the invitation shows its accepted state. Expired, revoked or wrong-account links do not grant access.

### TEN-03 | Resend and revoke invitations | L1, invited tenant

Steps: 1. Send a separate invitation and resend it. 2. Try the prior link, then revoke the current invitation. 3. Try the latest link.
Expected: Resend replaces the previous link; revoked or expired links cannot be accepted. Status and errors are clear.

### TEN-04 | Start, end and cancel | L1

Steps: 1. Start a draft tenancy with an accepted current tenant and eligible dates. 2. Attempt to start a draft without a tenant. 3. End a separate eligible active tenancy and cancel a separate draft; confirm each action.
Expected: Allowed transitions and unit occupancy update correctly. A draft with no tenant cannot start; invalid transitions are refused. Ending/cancelling affects current tenants and invitations according to the status.

### TEN-05 | Tenant home and rental history | T1

Steps: 1. Open Tenant overview and Tenancies with a current tenancy. 2. Open detail. 3. On a separate ended tenancy check rental history.
Expected: Current property, unit, landlord name, dates, rent and bond are visible; historical records remain available where permitted, and inactive actions are not offered.

### TEN-06 | Housemate request and approvals | T1, T2, L1

Steps: 1. T1 invites T2 from an eligible tenancy with available capacity. 2. T2 accepts and L1 approves (repeat on a second fixture in the reverse order). 3. Observe both parties before and after the second approval.
Expected: The person joins only after both required approvals; each waiting state and the final membership are accurate. Invitation is refused if capacity is full.

### TEN-07 | Housemate decline and withdrawal | T1, T2, L1

Steps: 1. On separate invitations have L1 decline and, where offered, have the requester withdraw. 2. Try the invalidated link and reopen the tenancy.
Expected: No membership is added; the status and any waiting steps update and invalidated invitations cannot be accepted.

### TERMS-01 | Edit tenancy and propose increase | L1, T1, T2

Steps: 1. Edit rent/bond on an active tenancy with current tenants and enter an increase. 2. Review the pending proposal on landlord and tenant views. 3. Have every current tenant approve.
Expected: The increase stays pending until required approvals are received, then applies once and appears in history. Unrelated permitted edits follow the existing rules.

### TERMS-02 | Decline and withdraw increase | L1, T1

Steps: 1. Propose an increase on a fresh fixture and decline as a current tenant. 2. Propose another and withdraw as landlord. 3. Review current terms and history.
Expected: Neither declined nor withdrawn proposal applies; both outcomes and the correct current rent/bond are visible.

## E. Maintenance, evidence, papers and reviews

### MAINT-01 | Report and progress issue | T1, L1

Steps: 1. T1 reports an issue on an active tenancy with title, description, priority and optional trade. 2. L1 opens it, acknowledges and starts work. 3. T1 refreshes the timeline.
Expected: Issue is scoped to the right tenancy/property; status and timeline progress from reported to acknowledged to in progress, and relevant notifications appear.

### MAINT-02 | Provider booking and completion | L1, T1

Steps: 1. Link a provider to P1. 2. On its open issue book that provider with an optional date, then mark the visit done. 3. Review as T1.
Expected: The provider and date appear to the tenant; booking and completion appear in the timeline without independently changing the issue status. Providers linked only to another property are not selectable.

### MAINT-03 | Two-sided closure | L1, T1

Steps: 1. L1 proposes closure with outcome and reason. 2. Verify L1 cannot approve their own proposal. 3. T1 approves. 4. On another issue propose closure as tenant and have L1 reject; then withdraw a fresh proposal.
Expected: Opposite-side approval closes the first issue; rejection leaves the second open and records the decision. Withdrawal removes the pending proposal, and only one open proposal is allowed.

### MAINT-04 | Issue photos and receipts | T1, L1

Steps: 1. Add a valid issue photo and open the thumbnail. 2. Add/open a receipt through the issue. 3. Remove your own test photo while open; try invalid or oversized media and adding to a closed issue.
Expected: Authorized files open and appear in the correct issue; upload and removal restrictions are enforced, with clear errors for invalid media or closed issues.

### COND-01 | Landlord condition notes and visibility | L1, T1

Steps: 1. Add a unit condition note as L1 with tenant visibility off. 2. Check T1's tenancy, then turn visibility on and refresh. 3. Edit the note.
Expected: Hidden notes do not appear to T1; shown notes appear on the correct tenancy and edits are reflected without exposing other units' data.

### COND-02 | Tenant condition evidence and decision | T1, L1

Steps: 1. T1 submits a condition report with a valid photo. 2. L1 opens the report and photo and approves it. 3. On a separate report reject with a reason; check both tenant outcomes.
Expected: Reports and photos are scoped to the tenancy; the landlord's decision and any rejection reason appear to the tenant and notify the appropriate party.

### COND-03 | More information and reply | L1, T1

Steps: 1. On a waiting report L1 asks for more information with a question. 2. T1 reads it, replies with a message and optional supported photo. 3. L1 reviews the reply and decides.
Expected: While waiting for a reply the landlord's decision controls are unavailable; the full question/reply history appears, and the report returns to review after the reply.

### COND-04 | Corrections and removal | T1, L1, A1

Steps: 1. T1 requests correction of a shown landlord note and removal of an eligible own report, giving required reasons. 2. Check waiting states; withdraw one request. 3. As A1 decide a separate pending request and return to the party view.
Expected: Pending requests replace duplicate actions; withdrawal restores eligibility when appropriate. Admin outcomes and reasons appear to the relevant parties, subject to permissions.

### DOC-01 | Publish and confirm tenancy paper | L1, T1

Steps: 1. L1 publishes a tenancy agreement with a valid file. 2. T1 opens it and confirms. 3. Both parties inspect the current version and status.
Expected: The paper and file are visible only to authorized parties; confirmation changes the version state and relevant notifications appear.

### DOC-02 | Flag, new version and escalation | T1, L1

Steps: 1. On a separate pending paper T1 flags a problem with a reason. 2. L1 reviews the reason and publishes a corrected version. 3. On another eligible flagged/expired version request an admin decision.
Expected: The flag, earlier versions and new version remain distinguishable; escalation is offered only when eligible and the status shows it is with an admin.

### DOC-03 | Tenant paper and file validation | T1

Steps: 1. Upload a notice, receipt or other allowed paper to a current tenancy. 2. Open it as L1. 3. Try a disallowed type, an invalid file and a file exceeding the size limit.
Expected: Allowed files appear to both authorized sides; landlord-only paper types and invalid uploads are rejected. A tenant cannot add a new version where the UI/API does not permit it.

## F. Notifications and shared UX

### NOTIF-01 | Inbox and deep links | T1, L1, A1

Steps: 1. Trigger a test event for each role. 2. Check unread count and filter, open an item and follow its destination. 3. Mark remaining items read.
Expected: Counts and read state update; links open the correct role-specific page without exposing private contact details. Missing or unauthorized destinations are handled safely.

### UX-01 | Search, pagination and responsive layout | All roles

Steps: 1. Use a populated paginated list, apply filters and navigate forward/back. 2. Check representative screens at phone, tablet portrait/landscape and desktop widths. 3. Open forms and dialogs with long text.
Expected: No records disappear or duplicate across pages; filters remain applied. Controls remain usable, dialogs scroll internally and wide tables scroll within their container.

### UX-02 | Keyboard, motion and error recovery | All roles

Steps: 1. Navigate tabs, menus, controls and dialogs by keyboard; check focus and Escape where supported. 2. Enable reduced motion. 3. Disconnect the API or use a controlled failure and retry.
Expected: Focus is visible and operations are reachable; reduced motion is respected. Failures are understandable and retry does not silently duplicate an action.

## G. Admin accounts, roles and security

### ADM-01 | Overview and admin navigation | A1

Steps: 1. Open /admin and inspect dashboard counts and available links. 2. Navigate to Accounts, Team and permissions and operational queues; use Back and tabs.
Expected: Accessible sections load with appropriate counts, and unavailable actions/sections are hidden or denied based on A1's permissions.

### ADM-02 | Account directory and details | A1

Steps: 1. Search Accounts by name/email, filter role and status, and paginate. 2. Open a tenant's detail and expand role permissions and individual grants. 3. Open a linked tenancy where available.
Expected: Matching records and status display correctly; detail and navigation are scoped to A1's permissions. Role-based access and individual grants are distinguishable.

### ADM-03 | Create and edit account | S1

Steps: 1. Create a disposable account with valid name, role and starting password. 2. Edit name/phone/role as permitted. 3. Try duplicate email, missing fields and editing immutable email.
Expected: Valid changes persist; invalid or duplicate input is rejected. Only authorized administrators can create/edit admin accounts or assign admin roles.

### ADM-04 | Suspend, reactivate and delete | S1

Steps: 1. Suspend a disposable signed-in account with a reason; try using its existing session. 2. Reactivate and sign in. 3. Delete a separate disposable account with a reason and try its session/email again.
Expected: Suspension ends sessions, reactivation restores eligible access, and deletion removes normal access while following soft-delete/email-reservation rules. Self and protected-account restrictions apply.

### ADM-05 | Reset another admin's authenticator | S1

Steps: 1. On a disposable enrolled admin verify identity using the test procedure. 2. Reset authenticator with a reason. 3. Sign in as that admin and inspect test email; try resend if offered.
Expected: Existing sessions end and authenticator must be enrolled again. The outcome reports email delivery where available; regular admins and self-reset attempts are refused.

### ADM-06 | Roles and inherited permissions | S1, A1

Steps: 1. In Team and permissions > Roles create a custom admin role with an allowed parent and permissions. 2. Expand/collapse permission groups, save, reopen and inspect inheritance. 3. Attempt a cycle or prohibited built-in parent change.
Expected: Role and direct permissions persist; inherited permissions are visible and cannot be incorrectly edited. Invalid hierarchy and built-in role changes are rejected.

### ADM-07 | Role membership and access ceiling | S1, A1

Steps: 1. Add a disposable admin to a custom role, then remove them where allowed. 2. As A1 attempt to grant an access right A1 does not hold or remove the person's final admin role.
Expected: Allowed membership changes are reflected; unauthorized privilege escalation and removing the last admin role are refused.

### ADM-08 | Permissions and individual grants | S1, A1

Steps: 1. Inspect permission detail and holders. 2. Create/edit a disposable permission if supported by the environment. 3. Grant an eligible permission to a disposable person with a reason, then revoke it. 4. Try granting without a reason or beyond A1's own access.
Expected: Holders and direct grants update, required reasons are enforced, and access beyond the administrator's authority is refused. Do not deactivate permissions needed by shared fixtures.

### ADM-09 | Roles and permission pagination | A1

Steps: 1. Open Roles and Permissions tabs with more than one page of test records. 2. Navigate Next/Previous and open a detail; use Back. 3. Refresh a paginated URL.
Expected: Each page returns the correct bounded result set and navigation returns to the proper workspace tab. No duplicate or skipped entries occur for unchanged data.

### ADM-10 | Bans and sessions | S1

Steps: 1. Create a disposable account/email/domain ban with a reason where the UI permits. 2. Verify affected sign-in and list/filter behaviour. 3. Lift the ban. 4. In Access tokens revoke a disposable user's active session.
Expected: Active bans prevent the applicable access, lifting them removes the block, and a revoked session can no longer access protected pages. Protected/self actions obey the application's rules.

## H. Admin operations, decisions and audit

### OPS-01 | Admin properties and tenancies | A1

Steps: 1. Open property and tenancy lists; search/filter and open a detail. 2. With proper permissions create/edit a disposable property or tenancy for a test landlord. 3. Inspect tenants, invitations and lifecycle controls.
Expected: The admin sees permitted records across landlords and can perform only authorized actions; shared tenancy lifecycle and validation rules still apply.

### OPS-02 | Admin read-only contact requests and providers | A1

Steps: 1. Search/filter Contact requests across test properties. 2. Search/filter Tradespeople by trade and owner. 3. Inspect available details and actions.
Expected: Lists show permitted records across owners, but contact details/contract notes remain private as designed; regular admins cannot respond to a tenant's contact request or edit a landlord's providers from these read-only lists.

### OPS-03 | Admin maintenance permissions | A1, S1

Steps: 1. Open an issue as regular admin and inspect timeline, photos and available actions. 2. Open the same issue as S1 and check actions supported for super admin acting on behalf. 3. Perform one permitted action on a disposable issue and inspect history.
Expected: A1 sees only authorized read-only controls; S1 sees supported actions and the resulting history identifies the actor/on-behalf party where implemented. Treat unavailable API-only actions as not present, not a failed UI control.

### OPS-04 | Admin review cases | A1

Steps: 1. Escalate an eligible rejected/expired condition report from a party account. 2. Open Review cases as A1, inspect the case and decide with a reason. 3. Reopen the party tenancy.
Expected: The case appears only when eligible and authorized; the decision and reason are recorded and the relevant party sees the outcome and notification.

### OPS-05 | Admin corrections and removal queues | A1

Steps: 1. Create separate pending correction and removal requests from party accounts. 2. Open each admin queue and detail; approve one and reject the other with required reason. 3. Check the party view and affected record.
Expected: Status, decision and reason update correctly; approved changes apply only to eligible records. Stale or already-decided requests cannot be applied again.

### OPS-06 | Admin document decisions | A1

Steps: 1. Escalate an eligible flagged or expired document version. 2. Open Document cases and inspect the file and reason. 3. Confirm the version or uphold the flag with a reason; verify the party view.
Expected: The decision applies to the correct version, is visible to the parties and does not expose the file to unrelated users.

### OPS-07 | Admin audit and change history | A1, S1

Steps: 1. Perform a test account or role change with a reason. 2. Open Audit log and applicable record change history; search/filter and open a detail where offered. 3. Check actor, timestamp and changed values.
Expected: Authorized viewers can find the relevant recorded event and reason; secrets are not exposed. Unavailable historical entries or endpoints should be recorded as gaps, not assumed present.

### OPS-08 | Error, stale and double-submit protection | All roles

Steps: 1. Open the same pending item in two sessions. 2. Decide or change it in one session; submit the stale action in the other. 3. Double-click a submission where safe using a disposable fixture.
Expected: The stale or duplicate action is refused or safely handled; it does not create duplicate decisions, grants or records. The user receives a useful result and can refresh.

## Coverage and known limits

The test plan covers the current tenant, landlord, public and admin web feature families documented in docs/features, including shared screens embedded inside tenancy and maintenance details. Test what the running build exposes and record discrepancies. External Google login, real email delivery, MFA setup, expiry, multi-page lists and concurrent cases require suitable fixtures/services. Rent payments, bond lodgement, tenant self-removal, chat and email change are not assumed to be implemented. Some super-admin actions are API-only or have historical verification gaps; do not mark UI cases as passing without observing the action. Developer-only wireframe/random tools and the separate mobile app are outside this user-facing web plan.

## Source references

Web routes: admin/app/tenant/, admin/app/(app)/landlord/, admin/app/(app)/admin/, admin/app/(site)/, admin/app/auth/. Shared workflows: admin/components/tenancies/, properties/, maintenance/, documents/, conditions/, providers/, notifications/, requests/. Rules and historical verification: docs/features/README.md and the feature documents for authentication, access, accounts, properties, listings, tenancies, invitations, terms, maintenance, documents, reviews, providers, bans, sessions, notifications and change history.
