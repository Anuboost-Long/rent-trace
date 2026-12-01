# Web system test run - 2026-12-01 (retest after fixes)

Plan: RentTrace Web System Test Plan v1.0 (62 cases). Run 1 (30 Nov 2026,
`2026-11-30-web-system-test.md`) found 15 defects: 7 cases failed and 2 were blocked. This run checks
the fixes and re-runs the whole plan.

Environment: the same local development machine. Next.js `next dev` on http://localhost:3000, Django
`runserver` on 127.0.0.1:8000, PostgreSQL 17 (Docker, port 5433), Redis. Email uses the console
backend; Google sign-in is not configured. The machine had restarted overnight, so Docker, the API
and the web app were started again from the repository before this run.
Build / commit: branch `fix/web-system-test-defects` (fix commit `b0f7bf4`), then merged with the latest `main` (`c6c6d08`) and re-verified, see below.
Tester / browser: Claude Code (automated agent), Microsoft Edge (Chromium 158) headless, driven by
Playwright. Widths 320, 390, 768, 1024 and 1280 px for UX-01.
Test fixture references (no secrets): the run-1 accounts and records (`@renttrace.test`, "QA …")
plus fresh run-2 data: tenant T4 (`qa-t4`), property P6 "QA R2 P6 House", tenancy 5, and a
disposable account D3 (`qa-d3`, deleted during ADM-04).

## How this run was done

1. **Retest of each fix.** Each defect was reproduced with the run-1 steps and checked in the browser
   after the fix.
2. **Re-run on fresh data.** The web-app fix for D-12 changed 57 call sites in 40 files across the app, so
   every case was run again. New records (T4, P6, tenancy 5, D3) were used where run-1 records had
   already changed state.
3. **Automated checks.**
   - Back end: `ruff format --check`, `ruff check`, `manage.py check`, the migrations check, OpenAPI
     validation and the full test suite (result below).
   - Admin app: `tsc --noEmit` and `eslint`.

As in run 1, these steps were set up through the back end rather than the browser, and are labelled
in the table:
- verification and reset links were issued with the same helpers the emails use, because the console
  email backend can't be read from outside the server;
- run 1's invitation expiry was moved into the past for the expired-link check.

## Results

| Case | Result | Observed outcome (run 2) | Evidence / defect |
| ---- | ------ | ------------------------ | ----------------- |
| AUTH-01 | Pass | Public pages open. `/tenant`, `/landlord`, `/admin` and deep links redirect to sign-in with a return path. | Re-run |
| AUTH-02 | Pass | T4 signs up and is asked to verify. The link verifies once, then shows "Link expired". T4 lands on `/tenant`. | Re-run. Email body not seen (console backend) |
| AUTH-03 | Pass | A weak password is refused with a message, and the resend and reset replies are neutral. | Re-run |
| AUTH-04 | Pass | Each role lands in its own area; a wrong password is refused. The Google part is still not testable here (provider not configured). | Re-run. Google part Blocked, as the plan directs |
| AUTH-05 | Pass | Full reset for T4: a weak password is refused, a valid one succeeds, the link is single-use, the old password fails and the new one works. The reply for an unknown address is neutral. | Re-run |
| AUTH-06 | Pass | A1 and A2 sign in with a code and land on **/admin**. An invalid code stays on the code page. An unused backup code works, and reusing it is refused. | D-13 fixed |
| AUTH-07 | Pass | T4's phone and photo are saved and the photo is served; email can't be edited. The password change with "sign out other devices" works (AUTH-08). | Re-run |
| AUTH-08 | Pass | After a password change with "sign out others", the revoked browser gets **"Your session ended"** on every tenant route and `/account`, and a revoked landlord gets the same. The other session stays signed in, and plain sign-out ends only that browser. | D-08 fixed |
| AUTH-09 | Pass | Other parties' tenancy, property and issue URLs give 404. Parties opening `/admin` are redirected. Limited admin A2 is refused anything beyond its role. | Re-run |
| LIST-01 | Pass | Search by name finds P6 (by design, search covers name, suburb and postcode, not the street). The rent filter, sort, empty state and Clear were checked in run 1, with code unchanged. | Re-run (search) |
| LIST-02 | Pass | P6's public page shows the unit without the private note. A unit set to Unavailable leaves the page, and setting it back to Vacant restores it. | Re-run |
| CONTACT-01 | Pass | T4's request on P6 shows to both sides, with no emails before acceptance. | Re-run |
| CONTACT-02 | Pass | After Accept, T4 sees L1's email; after Revoke it is hidden again. | Re-run |
| CONTACT-03 | Pass | Declined and Cancelled show to the right parties, and a new request is allowed after a decline. | Re-run |
| PROP-01 | Pass | P6 is created with a photo, a PDF and a private note. L2 gets 404 on it. | Re-run |
| PROP-02 | Pass | Directory search finds P6. | Re-run |
| PROP-03 | Pass | A unit is added and its capacity edited. Occupancy changes show on the public page, and an occupied unit has no occupancy control (run 1). | Re-run |
| PROP-04 | Pass | An oversized file is refused with a message. A valid PNG is saved and a text file named `.png` is refused by the server. | Re-run |
| PROP-05 | Pass | P6 is published. A property with no public unit gets the explained refusal. | Re-run |
| PROV-01 | Pass | The phone "abc" is refused: "Enter a phone number using digits, spaces, +, brackets or dashes, such as 0400 123 456." "0400 123 456" saves. Search works, and L2 can't see L1's tradespeople. | D-02 fixed |
| PROV-02 | Pass | The plumber is linked to P6 as preferred with private notes. T4 sees the contact and "Preferred" tag, not the notes. | Re-run |
| TEN-01 | Pass | A missing start date gives **"Choose a start date."** The unit rent prefills (400.00) and a draft is created. | D-03 fixed |
| TEN-02 | Pass | T4 accepts the invitation from their list and joins tenancy 5. | Re-run |
| TEN-03 | Pass | Resend keeps the invitation pending. The expired, revoked and earlier-link refusals were checked in run 1, with code unchanged. | Re-run |
| TEN-04 | Pass | A tenancy started today offers only **Cancel tenancy**. Cancelling releases D1, frees the unit and revokes the pending invitation, with **no Resend or Revoke** left. Tenancy 2 (started 30 Nov) still offers End. | D-04, D-05 fixed |
| TEN-05 | Pass | T4's detail shows terms and landlord name, without private notes. | Re-run |
| TEN-06 | Pass | D1 joins tenancy 5 only after both approvals (2 of 2); when full, Invite housemate is disabled. | Re-run |
| TEN-07 | Pass | L1's decline and T4's withdraw both leave the tenancy at 2 of 3, and nobody is added. | Re-run |
| TERMS-01 | Pass | $400 → $420 applies only after both tenants approve. | Re-run |
| TERMS-02 | Pass | A declined $450 and a withdrawn bond change leave rent at $420, and the history shows both. | Re-run |
| MAINT-01 | Pass | Issue 7 goes Reported → Acknowledged → In progress. | Re-run |
| MAINT-02 | Pass | The booking and "Visit done" show to T4, and the status is unchanged. | Re-run |
| MAINT-03 | Pass | L1 can't approve its own proposal, and T4's approval closes the issue. A rejected tenant proposal leaves the issue open with "Closing rejected". | Re-run |
| MAINT-04 | Pass | An oversized photo now says **"Photos can be up to 10 MB. This one is 11.5 MB."** Add and remove of a photo work. A closed issue offers no upload. | D-06 fixed |
| COND-01 | Pass | A hidden note isn't shown to T4; once shown, it appears. | Re-run |
| COND-02 | Pass | A report with a photo is approved. A rejected report shows its reason to T4. | Re-run |
| COND-03 | Pass | No decision controls while waiting for the reply. The reply shows and the report goes back to review. | Re-run |
| COND-04 | Pass | New tenant screens: **Ask for a correction** and **Ask to remove** show "…requested · waiting for an admin" with Withdraw, and no duplicate request is possible while one waits. Withdraw restores the ask button. The admin's decision and reason show to T1, with a notification. | Was Blocked, now built |
| DOC-01 | Pass | L1 publishes the lease and T4 confirms it. A landlord asking for a tenant-audience file now gets **403** (was 502). | D-07 fixed |
| DOC-02 | Pass | The flagged version 1 is kept under "Earlier versions · 1", and version 2 waits for the tenant. Escalation was checked in OPS-06. | Re-run |
| DOC-03 | Pass | A tenant receipt is visible to L1. An oversized paper now says **"Files can be up to 10 MB. This one is 11.5 MB."** and Upload is disabled. | D-06 fixed |
| NOTIF-01 | Pass | T4's badge (21) clears with Mark all as read. A1 receives the escalations (run 1). | Re-run |
| UX-01 | Pass | **No page-level sideways scrolling** on any checked page at 320, 390, 768, 1024 or 1280 px (visitor, T1, L1, L2, S1, including the new audit page). The dialog fits and scrolls at 320×568. | D-11 fixed |
| UX-02 | Pass | Keyboard focus, focus trap, Escape and reduced motion still pass. With the API stopped, signed-in areas say "RentTrace can't be reached right now … You are still signed in". After a lost reply, the form says **"We couldn't reach RentTrace, so we don't know whether that was saved. Refresh the page to check before trying again."** It stays usable, and exactly one record was saved. | D-12 fixed |
| ADM-01 | Pass | A1's overview loads. A2 only sees the sections its role allows. | Re-run |
| ADM-02 | Pass | Account search finds T4. | Re-run |
| ADM-03 | Pass | D3 is created, and a duplicate email is refused. | Re-run |
| ADM-04 | Pass | Suspending D3 ends its session; it can sign in again after reactivation, and deletion ends its session. | Re-run |
| ADM-05 | Pass | A regular admin has no Reset authenticator control. The reset itself was checked in run 1, with code unchanged. | Re-run |
| ADM-06 | Pass | Inheritance from QA Support is shown on QA Support Lead. | Re-run |
| ADM-07 | Pass | Removing A2's last role now says **"Everyone needs at least one role…"**. The Lead role isn't offered to A2 on its own edit page, and its roles stay unchanged. | D-14 fixed |
| ADM-08 | Pass | A grant of `tokens.view` takes effect for A2, and revoking it removes access. | Re-run |
| ADM-09 | Pass | Paged permissions load. | Re-run |
| ADM-10 | Pass | An email ban now **ends D1's live session** ("Your session ended") and **blocks sign-in**; lifting it restores access. S1's email-ban on itself and its own-domain ban are both **refused**, and no ban is created. | D-09, D-10 fixed |
| OPS-01 | Pass | A1 sees L1's new property P6. | Re-run |
| OPS-02 | Pass | Contact requests are listed without emails. | Re-run |
| OPS-03 | Pass | A1 is read-only on a new issue. S1's acknowledge is recorded as "QA SuperAdmin, for QA LandlordOne". | Re-run |
| OPS-04 | Pass | T4's rejected report is escalated; A1 approves it with a reason and T4 sees "Approved by an admin". | Re-run |
| OPS-05 | Pass | A1 approves T4's removal and the report is hidden from T4. A decided request offers no second decision; A2 is refused. | Re-run |
| OPS-06 | Pass | Paper cards now show **"Flag upheld by an admin"** or **"Confirmed by an admin"** with the admin's reason, to both sides. | D-15 fixed |
| OPS-07 | Pass | New **Audit log** (`/admin/audit`): a suspend and reactivate with reasons and a role edit appear with actor, time, reason and a before/after table (account_status ACTIVE → SUSPENDED). Search and the Accounts/Roles filter work, and the account page has a Change history card. A2 is refused and sees neither the menu item nor the card. No secret values are shown. | Was Blocked, now built |
| OPS-08 | Pass | A stale Decline after Accept is refused. A double approval records exactly one decision. A double-click creates one issue. | Re-run |

Summary: 62 cases. **62 Pass, 0 Fail, 0 Blocked, 0 Not run.**

| Severity | Cases | Passed | Failed | Blocked | Not run |
| -------- | ----- | ------ | ------ | ------- | ------- |
| Critical | 27 | 27 | 0 | 0 | 0 |
| Important | 31 | 31 | 0 | 0 | 0 |
| Workaround | 4 | 4 | 0 | 0 | 0 |
| Total | 62 | 62 | 0 | 0 | 0 |

Exit criteria are **met**: every Critical case passes, 100% of Important cases pass, and there are no
failed Workaround cases.

Automated checks:
- Admin app: `tsc --noEmit` and `eslint` pass.
- Back end: `ruff format --check`, `ruff check`, `manage.py check`, the migrations check and OpenAPI
  validation pass.
- Back-end test suite: 940 tests, 939 pass and 1 fails.
  - The failure is `accounts.tests.test_generate_jwt_key …test_write_replaces_only_the_key_and_never_prints_it`.
  - It asserts Unix file permissions `0600` on the generated `.env`, which Windows can't apply
    (it reports `0666`).
  - The command and test weren't touched by these fixes, so this is a Windows-only test issue, not
    a product defect, and it doesn't affect any web test case.
  - It should pass on macOS or Linux, or the test should skip the mode check on Windows.

Still outside what this environment can show (the plan's "Known limits"; these don't change a result
above):
- Google sign-in, because the provider isn't configured (part of AUTH-04).
- Delivery of real emails, because of the console backend.
- Pagination on Browse rentals and the property directory, because there are too few records.

## Re-verification after merging `main` (1 Dec 2026, afternoon)

While this branch waited for review, `main` gained 14 commits (PRs #23 to #25). They changed the UI of
all three interfaces:
- **Admin:** a new sidebar; account permissions moved to full width.
- **Landlord:** a new overview; properties shown as photo cards; property detail split into tabs
  (Photos & files, Providers).
- **Tenant:** account settings in their own layout; Log out now asks for confirmation.

`main` was merged into the branch and the whole plan was run again on the merged code, in all three
interfaces, on fresh data (tenant T5, a new landlord property and tenancy).

- **Merge conflicts, resolved without losing either side:**
  - Account page: main's full-width permissions are kept, plus the Change history card.
  - Notification bell: main's new `useUnreadCount` hook is used; its poll now survives a lost
    response.
  - Overview dashboard: main deleted it, so the old grid tweak was dropped.
- **Every fix still holds on the merged UI:**
  - D-01 to D-15 were retested;
  - all regression checks passed for admin, landlord and tenant;
  - Log out works in all three interfaces with main's new confirmation dialog.
- **One regression found and fixed (D-16).** Main's new full-width "Individual grants" panel brought
  back sideways scrolling at 320 px on the account page, by 21 px. Its grid now has a shrinkable base
  column, and main's new tabbed property detail got the same safeguard. The full UX-01 sweep is clean
  again (visitor, tenant, landlord, admin; 320 to 1280 px, including the new property tabs and the
  tenant account page).
- **Checks that "failed" because of the test scripts, not the app,** were each verified by hand:
  - Searches were run with a name the renamed script got wrong, or for a property whose only unit
    had become occupied. Occupied units are hidden from the public by design.
  - One backup code had already been used in the morning run.
  - A test opened the same account in two browser contexts, so the server's token-reuse protection
    correctly ended that session.

Result after the merge: **62 of 62 cases pass**.

## Defect log

| Defect ID | Test case | Severity | What happened | Fix | Fixed in build | Retest result |
| --- | --- | --- | --- | --- | --- | --- |
| D-01 | AUTH-01, LIST-01 | Important | The home page showed "No rentals are listed yet" when the API failed. | The home page shows "Rentals couldn't be loaded right now" when loading fails (`app/(site)/page.tsx`). | `fix/web-system-test-defects` | Pass |
| D-02 | PROV-01 | Workaround | The provider phone accepted any text. | Phone format check: digits, spaces, `+ ( ) -`, 6 to 15 digits (`providers/dtos/provider_fields.py`), with a test. | same | Pass |
| D-03 | TEN-01 | Workaround | A missing start date showed a raw date-format message. | A form check plus clear API messages: "Choose a start date." | same | Pass |
| D-04 | TEN-04 | Important | An active tenancy started today could be neither ended nor cancelled. | It can be cancelled until the day after its start date; End falls back to Cancel, and the UI offers Cancel. Unit occupancy is freed. Tests updated. | same | Pass |
| D-05 | TEN-04 | Workaround | A cancelled tenancy offered Resend and Revoke on its invitations. | Cancel and End revoke outstanding invitations, and a closed tenancy shows no invitation actions. | same | Pass |
| D-06 | MAINT-04, DOC-03 | Important | Oversized files failed silently. | 10 MB checks with messages on issue photos, paper uploads and condition photos. | same | Pass |
| D-07 | DOC-01 | Workaround | File routes turned an API 403 into 502. | Seven file routes pass 401, 403 and 404 through (`utils/file-route-status.ts`). | same | Pass |
| D-08 | AUTH-08 | Important | A revoked session on tenant routes was sent home with no prompt. | All three area guards send it to "Your session ended"; an API outage shows a "can't be reached" notice instead. | same | Pass |
| D-09 | ADM-10 | Critical | An email ban didn't stop an existing account. | `is_account_usable` checks email and domain bans, and creating one ends the matching sessions. 4 tests added. | same | Pass |
| D-10 | ADM-10 | Important | An admin could email-ban themselves or the super admin. | Self, super-admin and ceiling rules apply to every account an email or domain ban hits. | same | Pass |
| D-11 | UX-01 | Workaround | The whole page scrolled sideways at 768 px and 320 px. | Filter grids use shrinkable columns, and detail grids get a base column. | same | Pass |
| D-12 | UX-02 | Important | A lost response left the dialog stuck. | `utils/reach.ts` wraps every client server-action call (57 call sites in 40 files) and reports "We couldn't reach RentTrace…". | same | Pass |
| D-13 | AUTH-06 | Workaround | After two-step sign-in, admins landed on the public home page. | A full page load to the area after verification; a verified user on the MFA page goes to their own area. | same | Pass |
| D-14 | ADM-07 | Workaround | Removing someone's last role showed a raw validation message. | A clear message about suspending or deleting instead. | same | Pass |
| D-16 | UX-01 (after merging main) | Workaround | Main's new full-width "Individual grants" panel scrolled the account page sideways at 320 px. | Base `grid-cols-[minmax(0,1fr)]` on that grid and on the new tabbed property detail. | same, after merge | Pass |
| D-15 | OPS-06 | Workaround | An admin's document decision wasn't shown on the paper. | The API adds `admin_decision`, and the card shows the outcome and reason. | same | Pass |

Blocked cases in run 1, now built:
- **COND-04**: tenant screens for correction and removal requests (`components/conditions/record-request.tsx`).
- **OPS-07**: the audit log API and page, with a new `audit.view` permission (migration
  `accounts/0017`). See `docs/features/audit-log.md`.

Feature documents updated: bans-and-sessions, tenancy-lifecycle, service-providers, admin-users,
documents, reviews, authentication, maintenance, public-listings, and the new audit-log; the
features README is updated to match.
