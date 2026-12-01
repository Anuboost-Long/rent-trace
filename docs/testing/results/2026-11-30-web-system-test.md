# Web system test run - 2026-11-30

Plan: RentTrace Web System Test Plan v1.0 (62 cases). Expected results were taken from the plan;
where the build or feature documents differ, the difference is recorded, not absorbed.

Environment: local development machine. Next.js `next dev` on http://localhost:3000, Django
`runserver` on 127.0.0.1:8000, PostgreSQL 17 (Docker, port 5433), Redis. Email uses the console
backend, so no message was delivered anywhere. Google sign-in is not configured (no Supabase keys).
The database was empty before the run (0 users, 0 properties).
Build / commit: `7367aab` (main, clean working tree).
Tester / browser: Claude Code (automated agent), Microsoft Edge (Chromium 158) headless, driven by
Playwright. Widths 320, 390, 768, 1024 and 1280 px for UX-01.
Test fixture references (no secrets): every account uses the reserved domain `@renttrace.test`.

| Ref | What | ID |
| --- | --- | --- |
| S1 | `qa-s1`, super admin, created with the bootstrap service in a Django shell | user 1 |
| T1, T2, T3 | `qa-t1`, `qa-t2`, `qa-t3`, tenants, signed up through the web form | users 2, 3, 12 |
| L1, L2 | `qa-l1`, `qa-l2`, landlords, signed up through the web form | users 4, 5 |
| Unverified | `qa-unverified`, never verified | user 6 |
| A1 | `qa-a1`, built-in Admin role, created by S1 | user 8 |
| A2 | `qa-a2`, custom role "QA Support" only, created by S1 for permission-limit checks | user 11 |
| D1, D2 | `qa-d1` (suspend, ban and session cases), `qa-d2` (deleted) | users 9, 10 |
| P1 | L1's "QA P1 Newtown House": U1 (whole house, 3 people), U2 (studio) | property 1, units 1, 2 |
| P2 | L2's "QA P2 Glebe Apartment" | property 2 |
| P3, P4, P5 | Disposable L1 property, unit-less L1 property, admin-made property for L2 | 3, 4, 5 |
| Tenancies | 1 draft, later cancelled; 2 active on U1 with T1, T2 and T3; 3 on P3, ended | 1, 2, 3 |
| Providers | "QA Plumbing Co" (P1), "QA Sparky P3 Only" (P3), plus 3 validation leftovers | 1 to 5 |

## How the run differed from the plan's setup

- **Environment fixes, both approved by the user during the run.**
  - `admin/.env.local` was created with `API_KEY`. Without it the web app's server calls all
    returned 401 (see D-01).
  - `MFA_ENCRYPTION_KEY` was appended to `back-end/config/.env`, and the API was reloaded. Without
    it no regular admin could get past the required two-step setup.
  - Both files are gitignored.
- **Email links.** The console email backend can't be read from outside the running server. For
  verification, reset and invitation links, a fresh link was issued in a Django shell through the
  same helpers the emails use (`issue_link`, `new_link`). That link was then opened and used in the
  browser. The email bodies themselves were not seen (AUTH-02, AUTH-03, AUTH-05, TEN-02, TEN-03,
  ADM-05).
- **Time-dependent set-up in a Django shell.**
  - The start date of tenancy 3 was moved to yesterday so it could be ended (see D-04).
  - One invitation's expiry was moved into the past for the expired-link check.
- **Requests the web UI can't create.** The correction and removal requests for OPS-05 were
  created through the back-end services as T1, because the party screens aren't built (COND-04).
- **Sensitive values printed.** During AUTH-06 the authenticator setup key and three backup codes
  of the disposable `qa-a1` account appeared in the agent's console output. They are test-only.
  The key was replaced by the ADM-05 reset; reset A1 again if those codes matter.

## Results

| Case | Result | Observed outcome | Evidence / defect |
| ---- | ------ | ---------------- | ----------------- |
| AUTH-01 | Pass | Home and Browse rentals open signed out. `/tenant`, `/landlord`, `/admin` and deep links redirect to `/auth/sign-in?redirect=…`. No private data is shown. | D-01 (found here: before the API key fix, the home page showed "No rentals are listed yet" while the API answered 401) |
| AUTH-02 | Pass (partial) | Sign-up gives "Check your email", and sign-in before verification is refused. The verify page needs a Confirm click. The link works once, then shows "Link expired"; a garbage token shows the same message. The tenant lands on `/tenant`, the landlord on `/landlord`. | Email body not seen (console backend) |
| AUTH-03 | Pass (partial) | Missing fields and a malformed email hit the browser's required/format checks. A weak password gets "too short, at least 10 characters". Resend gives the same neutral reply for an existing and an unknown address; a duplicate sign-up also gets the neutral reply. | Inbox not checked |
| AUTH-04 | Pass (Google Blocked) | Both roles reach their own area. A wrong password and an unknown email both show "Email or password is incorrect". Google: the page says "Google sign-in isn't set up on this server yet". | Google part Blocked: provider not configured |
| AUTH-05 | Pass | Neutral reply for T1 and for an unknown address. A weak password is rejected and a valid one succeeds. Reusing the link shows "Link expired". The old password fails and the new one works. | Minor: the weak-password toast stays visible after success |
| AUTH-06 | Pass | A1 is forced to set up two-step sign-in (QR code plus manual key). An invalid code stays on the code page, and a valid code gets in. Backup codes are shown once. An unused backup code works; reusing it gives "That code is incorrect or has already been used". S1 is not asked for two-step (super-admin policy). | D-13; no visible error text after an invalid code |
| AUTH-07 | Pass | Name and phone save. Choosing a photo shows a preview, and Cancel discards it. A saved PNG is served at `/profile-pictures/2`. Remove brings back the initials. Email can't be edited. Password change rejects a wrong current password and a weak new one, then succeeds, and "sign out other devices" ends the other session. | |
| AUTH-08 | Fail | Signing out in one profile ends only that session. A password change with "sign out others" revokes the other session. **But** every tenant route (`/tenant`, `/tenant/tenancies`, `/maintenance`, `/requests`, `/notifications`) sends a revoked session to the public home page `/` with no prompt. Only `/account` shows "Your session ended". No data is exposed. | D-08 |
| AUTH-09 | Pass | T1 and T3 get 404 on another tenancy. L2 gets 404 on P1, its units, tenancy 2 and issue 1. Tenants and landlords opening `/admin/*` or each other's area are redirected. L2 gets 404 on another owner's file URLs. Step 4 used A2 (limited role): bans, tokens, access, grants, properties, tenancies and document cases all show "You don't have permission…". | A1 holds almost every admin permission, so A2 was used for step 4 |
| LIST-01 | Pass (partial) | Search (Glebe), the highest-rent filter (keeps sort), sort high to low, the empty state with "Clear filters", and clearing all work. Filters are kept in the URL. | Pagination not testable (3 to 4 listings); state and suburb filters not exercised |
| LIST-02 | Pass | The P1 public page shows the gallery, units and rent, "Listed by QA L.", and no private notes or email. A unit set to Unavailable drops off the page and comes back when set to Vacant. An occupied unit drops off after the tenancy starts. Private file URLs redirect a visitor to sign-in. | |
| CONTACT-01 | Pass | The message is required, and the button stays disabled until one is entered; the field is capped at 1,000 characters. After submitting, both sides see a pending request with listing, unit and message, and no emails. L1 is notified. | |
| CONTACT-02 | Pass | Accept (with confirmation) shows each side the other's email. Revoke hides them again, and both see "Revoked". T1 is notified of both. | |
| CONTACT-03 | Pass | Declined and Cancelled show to the right parties, and details stay hidden. A second open request on the same listing is blocked ("Request sent"). Sending a new request after a revoke is allowed, per contact-requests.md. | |
| PROP-01 | Pass | Created with a photo, a PDF and private notes, and the edit saved. L2 gets 404 on the page, its edit page and a unit page. Private notes don't appear on the public page or to tenants. | |
| PROP-02 | Pass (partial) | Search by name and address, the status filter (empty state plus Clear), opening a row and Back all work. No page-level sideways scroll at desktop width. | Pagination not testable; tablet width, see D-11 |
| PROP-03 | Pass | Unit add and edit save (rent, capacity, public). Occupancy changes on a spare unit. An occupied unit has no occupancy control ("Set automatically"), so it can't be set to Vacant; this is enforced by hiding the control, with no error shown. Changing U1's advertised rent from $500 to $520 leaves tenancy 2 at $550. | |
| PROP-04 | Pass | PNG, JPEG and PDF save to the right unit and open with the correct content type; "Make cover" is offered. Oversized and `.txt` files are refused before upload with messages. A text file named `.png` is refused by the server ("Photos must be JPEG or PNG images"). Removal works. | |
| PROP-05 | Pass | With no public unit, publishing is refused: "Make at least one unit public before listing the property." Unlisted listings disappear from public results. | Minor: the unlisted public URL shows a 404 page with HTTP 200 |
| PROV-01 | Fail | Create, search by contact name, trade filter and the detail/edit form work. L2 sees none of L1's providers (404 and an empty directory). An empty business name and a malformed email are blocked by the browser. **But** the phone "abc" is accepted, and a provider can be saved with no trade. | D-02 |
| PROV-02 | Pass | Link from the picker, Mark preferred, and private Notes ("Tenants never see these"). T1 sees contact details and the "Preferred" tag but no notes. Unlink (with confirmation) removes only the link; the provider stays in the directory. | |
| TEN-01 | Pass | Create is disabled until a property is chosen. Unit rent prefills (500.00). A negative rent is refused (min 0.01). End dates before the start can't be picked. A missing start date is rejected. Draft created with the selected unit and terms. | D-03 (message for a missing start date) |
| TEN-02 | Pass | The invitation appears on T1's overview and tenancy list. After Accept, T1 joins, L1 sees T1 under Tenants, and the invite shows "Accepted". When T1 opens T2's link: "Sign in with the email this invitation was sent to", and Accept is refused. | Link opened was a stand-in (see above) |
| TEN-03 | Pass | After Resend, the earlier link shows "invalid or has expired". After Revoke, the latest link is refused and the status is "Revoked". An expired link is refused and the status is "Expired". | |
| TEN-04 | Fail | Starting with no tenant is refused ("Add a tenant first…"). Starting tenancy 2 makes U1 Occupied and drops it from the public page. Cancelling a draft gives "Cancelled". Ending a tenancy (start date moved into the past) gives Ended: tenants released, unit Vacant, no actions left. **But** an Active tenancy that started today can't be ended or cancelled, and the cancelled tenancy still offers Resend and Revoke. | D-04, D-05 |
| TEN-05 | Pass | The overview and detail show property, unit, landlord name, dates, rent and bond, with no private or tenancy notes. T2's ended tenancy appears under Rental history with no actions. | Minor: the ended tenancy still says "Invite them here"; "you left" shows the day after the end date (by design) |
| TEN-06 | Pass | Order 1: T2 accepts ("Waiting for the landlord"), L1 approves, and T2 joins (2 of 3). Reverse order: L1 approves ("Waiting for them"), T3 accepts, and T3 joins (3 of 3). When full, Invite housemate is disabled. | The "This place is full" reason is only a hover tooltip |
| TEN-07 | Pass | L1's decline shows "Declined" on both sides, and the invite disappears from T3. T1's withdraw shows "Withdrawn", and the old link is refused. Nobody is added. | L1 sees a tenant-withdrawn invite labelled "Revoked" |
| TERMS-01 | Pass | A $500 to $550 increase stays pending ("Waiting for tenants to approve", expires 14 Dec) and shows each tenant's approval. It applies after the third approval and appears in "Rent and bond history" on both sides. A notes edit applied at once. | |
| TERMS-02 | Pass | T1 declines $600, and nothing applies. L1 withdraws a bond increase. History shows Declined, Withdrawn and Applied, and rent and bond stay $550 and $2,000. | |
| MAINT-01 | Pass | Issue 1 is on tenancy 2 (P1, U1). Reported, then Acknowledged, then In progress, with history entries. T1 is notified of acknowledgement and start of work; L1 of the new issue. | |
| MAINT-02 | Pass | Only P1's plumber is offered ("matches the problem"); the P3-only electrician is not. Booking with a date shows the provider's contact and date to T1. "Mark visit done" is added to the history, and the status stays In progress. | Minor: a past booking date (3 Nov) was accepted |
| MAINT-03 | Pass | L1's own proposal shows L1 only "Withdraw". T1's "Approve closing" closes the issue, and the history shows who and why. On issue 2, T1 proposes and L1 rejects, and the issue stays open with "Closing rejected". Only one open proposal at a time; withdrawing restores "Propose closing". | |
| MAINT-04 | Fail | A JPEG photo is added and opens for T1 and L1; L2 gets 401. A fake PNG and a PDF are refused ("Photos must be JPEG or PNG images"). T1 can remove their own photo. The receipt PDF opens. A closed issue offers no upload controls. **But** an oversized photo just greys out "Add a photo" with no error. | D-06 |
| COND-01 | Pass | A hidden note is not visible to T1. Once shown, T1 sees it under "Condition of the unit". An edit shows the newest wording. T2, on another unit, never sees it. | During this case the agent overwrote U1's description by mistake and restored it |
| COND-02 | Pass | Reports with and without a photo belong to tenancy 2. The evidence photo opens for L1 and T1, but not for L2 (404) or housemate T3 (401). Approve and Reject (with reason) show to T1 with notifications; L1 is notified of new reports. | |
| COND-03 | Pass | "Ask for more information" with a question. While waiting, L1 has no Approve or Reject. T1 replies with a message and photo. The full question and reply history shows, the report returns to "Waiting for you", and it is approved. | |
| COND-04 | Blocked | There is no web screen for tenants or landlords to request a correction or removal, or to withdraw one (README and reviews.md: not built). The admin decision step passed under OPS-05. | Feature not in the web UI |
| DOC-01 | Pass | The agreement is published, "Waiting for the tenant". T1 confirms and both sides see "Confirmed". Notifications go both ways. L2 gets 404 on the file. One tenant's confirmation is enough, by design. | D-07 (found here) |
| DOC-02 | Pass | Flag with reason gives "Flagged by the tenant" on both sides. Version 2 is published, with "Earlier versions · 1". "Ask an admin to decide" is offered only on flagged versions; after it, both sides see "With an admin". | Notices need no consent, so they have no Confirm or Flag (by design) |
| DOC-03 | Pass | Tenant types are Notice, Receipt and Other paper only. A valid PDF uploads, and L1 opens it. A fake PNG and a `.txt` are refused ("Documents must be PDF, JPEG or PNG files"). No tenant "New version". | D-06 (an oversized file is silently dropped) |
| NOTIF-01 | Pass | T1, L1, T2 and A1 all have inbox items. The unread badge and Unread filter work. Opening an item marks it read (19 to 18) and goes to the right page. Mark all as read clears the badge. T1's 28 items page as 20 + 8 with no repeats. A1 sees the three escalations. | Unread count fetched about 4 times per page load |
| UX-01 | Fail | Visitor, T1, L1 and S1 screens were checked at five widths; tables scroll inside their own containers. A long-text dialog at 320×568 fits and scrolls inside, with 44 px buttons. **But** some pages scroll sideways as a whole at 768 px and 320 px. | D-11 |
| UX-02 | Fail | Tab order and visible focus are fine (inputs show focus on their wrapper). A dialog traps focus, closes on Escape and returns focus. The account menu works with Enter and Escape. With reduced motion, no long animations run. **But** a dropped server response leaves the dialog stuck with no message while the record was saved. | D-12 |
| ADM-01 | Pass | A1's dashboard shows a "decision waiting" item and links that work; every section loads with counts. A limited admin (A2) only sees what its role allows. | |
| ADM-02 | Pass | Search by name and by email, the role filter and the status filter (empty state) work. The detail page separates role permissions from individual grants. The linked tenancy opens. | |
| ADM-03 | Pass | Missing fields are blocked by the browser. A weak password and a duplicate email give clear errors. A1, D1 and D2 are created as verified accounts. Name and phone edits save; email is read-only. Only S1 and A1, whose roles allow it, can create admins. | Role change on an existing person not tried |
| ADM-04 | Pass | Suspend needs a reason; D1's live session ends and sign-in is refused. Reactivate restores access. Delete ends D2's session and blocks sign-in. The email stays reserved: re-sign-up gets the neutral reply and no account is created. Nobody can suspend, ban or delete themselves. | The delete dialog has no reason field (doc: reason is optional) |
| ADM-05 | Pass | S1's reset needs a reason, ends A1's session and reports "Reset email sent"; A1 must set up again with a new key. A1 has no reset control for anyone, and nobody can reset themselves. | Email delivery not seen |
| ADM-06 | Pass | "QA Support" and "QA Support Lead" (inherits from QA Support) are saved and reopened correctly. Inherited permissions are greyed out ("inherited from QA Support"). A cycle is refused ("A role can't inherit from itself or from its own children"). The built-in Admin role's parent is locked. | |
| ADM-07 | Pass | Adding A2 to Lead and removing it again work. Removing A2's last admin role is refused. A2 can't give itself a role. A2 can't grant `bans.manage` ("You can't give access you don't have yourself"). | D-14 (refusal message) |
| ADM-08 | Pass | Permission detail lists who holds it, through roles and as grants. A grant without a reason is blocked. A grant with a reason appears with the reason and date. Revoke works. A disposable permission was created and renamed. A2 can't grant beyond its own access. | The grant picker lists permissions the admin doesn't hold |
| ADM-09 | Pass | 62 permissions split 20/20/20/2 with no repeats. Next, Previous and refreshing a paged URL show the same rows. Browser Back returns to the same page; the in-app Back link returns to the Permissions tab. | In-app Back drops the page number |
| ADM-10 | Fail | An Account ban ends the session and blocks sign-in; banning your own account is refused; Unban with a reason lifts it. A domain ban blocks sign-up. Revoking an access token ends that session; S1's own token can't be revoked. **But** an email ban doesn't block an existing account, and S1 could email-ban itself. | D-09, D-10 |
| OPS-01 | Pass | Properties across landlords with search, owner and private notes. A1 created P5 for L2, and L2 sees it. The tenancy status filter works. Tenancy detail shows tenants and lifecycle controls. A tenancy on a property with no units is blocked ("Add a unit first"). | |
| OPS-02 | Pass | Contact requests across owners, with no emails or phones and no actions; the status filter works. Tradespeople across owners, with no contract notes and no edit controls; the trade filter works. | Provider phone and email are visible to admins; no owner filter (searches business and contact name only) |
| OPS-03 | Pass | A1 sees an issue's history read-only, with no controls. S1 gets Acknowledge, Book tradesperson and Propose closing. S1's acknowledge is recorded as "QA SuperAdmin, for QA LandlordOne". | |
| OPS-04 | Pass | T1 escalates a rejected report. It appears in A1's Review cases with both sides' reasons; A2 is refused. A1 approves with a reason. T1 sees "Approved by an admin" with the admin's reason and gets a notification. | |
| OPS-05 | Pass | Approving the correction makes the new wording current for T1 and L1. Rejecting the removal shows "Rejected. The records stay visible." A second decision from a stale tab is refused ("This has already been answered or withdrawn"). A2 is refused. T1 is notified of both, with reasons. | Requests created through back-end services (party UI not built) |
| OPS-06 | Pass | The case shows the version, flag and escalation reason. "Uphold flag" with a reason empties the queue, and T1 is notified with the reason. | D-15; the file opens only from the tenancy, not from the case |
| OPS-07 | Blocked | There is no audit log screen (admin-design-alignment.md: "Audit log (A7) has no API") and no change history on account, role, tenancy or property pages. Only maintenance shows a history. History rows are written to the database but nothing shows them. | Gap: not built |
| OPS-08 | Pass | A stale contact-request Decline after Accept is refused ("This request is accepted, so it can't be changed"). A second rent approval from a stale tab is idempotent (no duplicate decision). Double-clicking "Send report" creates one issue. A stale admin decision is refused (OPS-05). | |

Summary: 62 cases. 53 Pass, 7 Fail, 2 Blocked, 0 Not run.

| Severity | Cases | Passed | Failed | Blocked | Not run |
| -------- | ----- | ------ | ------ | ------- | ------- |
| Critical | 27 | 24 | 3 (AUTH-08, TEN-04, ADM-10) | 0 | 0 |
| Important | 31 | 27 | 2 (MAINT-04, UX-02) | 2 (COND-04, OPS-07) | 0 |
| Workaround | 4 | 2 | 2 (PROV-01, UX-01) | 0 | 0 |
| Total | 62 | 53 | 7 | 2 | 0 |

Exit criteria are **not met**: three Critical cases fail, and the Important pass rate is 27 of 31
(87%, short of 95%).

Blocked or untested:
- Blocked: COND-04 (party screens not built) and OPS-07 (audit log not built).
- Not tested in parts of passing cases:
  - Google sign-in (not configured).
  - Real email delivery (console backend).
  - Pagination on rentals and the property directory (too few records).
  - State and suburb filters on Browse rentals.
  - Changing the role of an existing person.

## Defect log

| Defect ID | Test case | Severity | What happened | Steps to reproduce | Fixed in build | Retest result |
| --- | --- | --- | --- | --- | --- | --- |
| D-01 | AUTH-01, LIST-01 | Important | When the API rejects the web app's API key, the home page shows "No rentals are listed yet" instead of an error. The failure looks like an empty result. The root cause in this environment was `admin/.env.local` missing `API_KEY`. | Start the admin app without `API_KEY`, then open `/`. The API log shows 401 and the page shows the empty state. | | |
| D-02 | PROV-01 | Workaround | The provider phone accepts any text ("abc"); there is no format check (`providers/dtos/provider_fields.py`). A provider can also be saved with no trade. | As L1, add a tradesperson with phone "abc". It saves. | | |
| D-03 | TEN-01 | Workaround | A missing start date shows the raw API message "Date has wrong format. Use one of these formats instead: YYYY-MM-DD." | New tenancy: choose property and unit, leave the start date empty, then Create. | | |
| D-04 | TEN-04 | Important | An Active tenancy whose start date is today or later can't be ended or cancelled. End fails with "This tenancy hasn't started yet. Cancel it instead.", but Cancel only accepts DRAFT and PENDING (`end_tenancy.py`, `cancel_tenancy.py`). | Start a tenancy dated today, then click End tenancy. | | |
| D-05 | TEN-04 | Workaround | A cancelled tenancy still shows Resend and Revoke on its invitations; the server then refuses with "This tenancy has ended or been cancelled." | Cancel a draft that has a pending invite, then click Resend. | | |
| D-06 | MAINT-04, DOC-03 | Important | Oversized files fail silently. On an issue, "Add a photo" just greys out. In "Upload a paper", submit does nothing, the dialog stays open, and the request never reaches the API. | As T1, choose an 11 MB JPEG as an issue photo, or as a tenancy paper. | | |
| D-07 | DOC-01 | Workaround | The file proxy routes turn an API 403 into HTTP 502 (`app/document-files/[audience]/[fileId]/route.ts`; the same pattern is in the other file routes). | As L2, request `/document-files/tenant/<id>?tenancy=2`. The API says 403 and the browser gets 502. | | |
| D-08 | AUTH-08 | Important | On tenant routes, a revoked or expired session is sent to the public home page with no sign-in or "session ended" prompt. `/account` handles it correctly. | Revoke a tenant's session (password change with "sign out others"), then open `/tenant/tenancies` in the revoked browser. | | |
| D-09 | ADM-10 | Critical | An EMAIL ban doesn't stop an existing account. Its live session keeps working and a new sign-in succeeds, contradicting the ban dialog ("signed out and can't sign in") and `back-end/docs/authentication.md` §7. Password sign-in and the per-request check only look at ACCOUNT bans; `is_identity_banned` is used only by sign-up, Google sign-in and create-user. | As S1, ban `qa-d1@renttrace.test` as Email, then sign in as D1. It succeeds. | | |
| D-10 | ADM-10 | Important | Email and domain bans skip the self and protected-account checks (`bans/services/create_ban.py` only checks ACCOUNT bans). An admin can email-ban themselves or the super admin, which would lock them out once D-09 is fixed. | As S1, create an Email ban on `qa-s1@renttrace.test`. It shows "Ban created". | | |
| D-11 | UX-01 | Workaround | The whole page scrolls sideways. At 768 px the filter bar's Search or "Apply filters" button is off-screen on `/landlord/properties` (30 px), `/landlord/providers`, `/admin/users` (81 px), `/admin/tokens` and `/admin/tenancies`. At 320 px the "Account actions" card on `/admin/users/<id>` overflows by 21 px. | Open those pages at 768 px or 320 px width. | | |
| D-12 | UX-02 | Important | If the response to a form submission is lost, the dialog stays stuck: Cancel and Send are disabled, no message appears, and only a reload recovers. The server has already saved the record, so re-reporting creates a duplicate. | In the browser, drop the response to "Send report" (for example with a network interception tool). The issue is saved and the dialog stays stuck. | | |
| D-13 | AUTH-06 | Workaround | After entering a valid two-step code, an admin lands on the public home page `/` instead of `/admin`. | Sign in as an enrolled admin and enter a valid code. | | |
| D-14 | ADM-07 | Workaround | Removing someone's last admin role is refused with the raw API text "Ensure this field has at least 1 elements." | As S1, edit an admin and untick their only role, then Save. | | |
| D-15 | OPS-06 | Workaround | After an admin upholds a flag, the paper card on both sides still says "Flagged by the tenant", with no admin outcome or reason. That only appears in the notification. Condition reports, by contrast, show "Approved by an admin" with the reason. | Escalate a flagged version, then Uphold flag as A1, then open the tenancy as T1 or L1. | | |

Other observations, not logged as defects:
- The notification unread count is fetched about 4 times per page load.
- Unlisted public listings return a 404 page with HTTP 200.
- Booking a tradesperson for a past date is accepted.
- Landlords get "New version" on papers that tenants uploaded (the doc allows it).
- Next.js shows LCP image warnings on public pages.
- The "Blocking Route" dev overlay badge (already documented in reviews.md).
- An invalid two-step code shows no visible error text.
