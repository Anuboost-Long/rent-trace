# To do

Updated 30 November 2026. Kept so a fresh session can pick up on what's left without re-deriving
context. Older done-item detail lives in `git log` and the feature docs, not here.

## What's left

**Current plan: [Demo plan](demo-plan.md)** (a working demo of every feature, hosted on Supabase, Render and Vercel). The notes below are the detail behind it.

Updated 30 November 2026 after checking every back-end route against the code and every route against the
admin screens. The full back-end suite (930 tests), `manage.py check`, the migration check, the schema
validation and Ruff all pass.

**Working mode (28 Nov 2026):** everything goes on one branch, `feat/launch-ready`, with one draft PR (#22)
so CI runs on every push. One final PR into `main` when the whole thing is ready.

All the APIs listed in the earlier plan are built: maintenance photos and receipts, `business_change_history`
for property, unit, rent and bond edits (`record_business_change`), super admin maintenance actions, tenant
document upload, escalating a flagged document, and expiry of a confirmation (worked out on read after 14
days, so no scheduled job). Every list and action endpoint has a screen except the ones under "Still missing".

**Built 30 Nov 2026 (API and screens, committed):** a tenant adding a version to their own paper, a super admin acting
for a party on corrections, removals and papers, and the change-history read endpoint with an Audit log page. See the
feature docs ([Documents](features/documents.md), [Reviews](features/reviews.md),
[Change history](features/change-history.md)). The tenant button was seen in a browser; the admin screens were not.

**Still missing:**

1. A history section on each tenancy page (the Audit log page lists everything, filterable by kind).
2. Single-record `GET` pages for contact requests, documents and landlord properties and tenancies. The lists show what
   they need, so build these only if a detail page is wanted.
3. Hosting: Dockerfile, Supabase Storage switch, `seed_demo`, deployment hand-off (see [Demo plan](demo-plan.md)).

**Built, not yet seen in a browser:** admin design alignment (8 phases), date display, the landlord overview,
super admin maintenance status moves, the authenticator-code step, alert stacking and timing, and phone
layouts for most screens (320px for nearly all). Walk these as tenant, landlord, admin and super admin.

**Email:** sending now goes over SMTP with a Google app password (`EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend`
in `config/.env`; see the back-end README). A test message and the app's forgot-password email both arrived on 30 November 2026, including at a different
address from the sender. Invitations and the authenticator reset notice use the same backend but were not
re-sent after the switch.
Gmail caps sending at about 500 messages a day, so use a transactional email service before real users.

**Loose ends:** `npm audit` reports 7 moderate vulnerabilities in admin; the dev overlay's "Date.now()" warning
(dev-only, `next build` is clean); run `python manage.py migrate` on any other database after pulling.

**Then:** mobile (`mobile/`, an Expo app), not started.

## Context a new session needs

- Work happens on short branches off `main`, one pull request each, straight into `main` (stacked PRs
  were merged into the wrong base once). Back end on :8000, admin on :3000, Postgres and Redis in Docker.
- The back end sends **real email over Gmail SMTP** (`config/.env`). Never trigger a send to
  a made-up address from the screens. For automated tests, `mock.patch` the email function (e.g.
  `tenancies.integrations.emails.send_invitation`, `communications.integrations.emails._send`).
- Local test accounts (same throwaway password, recorded outside the repo in the session
  scratchpad — gone between sessions; reset with `make_password` on `UserCredential` via
  `manage.py shell` if needed): landlord `kimlongly57+landlord@gmail.com`, tenant
  `kimlongly57+tenant@gmail.com`, tenant `kimlongly57+housemate@gmail.com`, tenant
  `test.tenant2@renttrace.test`. **Never** sign into `kimlongly57@gmail.com` (bare, no alias) or
  the regular admin account (`kimlongly53@gmail.com`) — those are the user's own real accounts;
  the user logs into those themselves.
- Dev-database test data from the reviews walkthroughs: tenancy 6 holds several condition reports
  (approved, rejected, withdrawn, escalated, one still waiting in Review cases), and
  `test.admin@renttrace.test` is a throwaway regular admin (password in the session scratchpad, gone
  between sessions; authenticator already set up).
- Test data in the dev database: property 3 "Walkthrough house" (unit 4) is **OCCUPIED** (tenancy
  6, Active, `kimlongly57@gmail.com` primary tenant + `kimlongly57+housemate@gmail.com` approved
  housemate) — correctly dropped out of public listings. It also has a DECLINED rent change in
  its history ($650/week → $700/week) from verifying item A — rent is still $650. Tenancies 1–5
  and 7 are ended/cancelled/revoked test data. Maintenance issues 1 (closed) and 2 (open), contact
  requests 2 (revoked) and 3 (accepted), tradesperson "Spark Electrical". Tenancy 6 also holds test condition
  reports from the reviews walkthrough (approved, rejected, withdrawn) and one dispute case. Delete or reuse as
  needed.
- Browser checks use Claude in Chrome. Signing in as another user means signing out first — all
  roles share one cookie on localhost.

## Done this session (15 Nov 2026)

- **Admin walkthrough** (tenancies, properties, occupancy) — `docs/features/admin-tenancies.md`,
  `tenancy-lifecycle.md`, `properties.md`, README "Known issues".
- **Real-email tests**: tenant invitation + resend + revoke, housemate request (+ in-app
  notification), contact request — all confirmed against real Gmail. See
  `tenant-invitations.md`, `housemate-invitations.md`, `contact-requests.md`.
- **A — declined/withdrawn rent proposals** now show in the tenant's rent history (`4c5a627`). See
  [Rent change approval](features/rent-change-approval.md).
- **B — rejected maintenance closing** shows "Closing rejected" in the issue timeline (`1c1dee9`).
  See [Maintenance](features/maintenance.md).
- **C — manual unit occupancy control** (Vacant/Partly occupied/Unavailable), refused while a
  tenancy is active (`d3e5211`). See [Properties](features/properties.md).
- **G — invitation preview**: accept page now names the property/unit before accepting
  (`f0f62f7`).
- **F, H — small UI fixes**: empty-properties state, maintenance filter button layout (`f0f62f7`).
- **I — tradespeople pagination**: checked, not reproducible, no change needed.
- **Decided, not building now**: `completed_by` on maintenance visits — only the landlord can mark
  a visit done today, so current behaviour is already accurate; revisit only if that changes.

Full detail, code locations and live-verification notes for all of the above are in the commits
and the linked feature docs — not duplicated here.

## Housekeeping

- Run `python manage.py migrate` on any other database — `notifications/0008` was missing in dev
  until this session and caused a generic 500 when booking a tradesperson. Consider a clearer
  error message for that case.
- Before finishing any back-end change, run the checklist in `back-end/AGENTS.md` section 7.
