# Demo plan

Written 30 November 2026. The target is a **working demo that shows every feature**, not an enterprise
launch. Someone else will do the UI and UX polish and the mobile layouts later, so this plan builds the
pages and flows, and leaves the finishing for them.

## Scope

**In:** every feature reachable through a page, on the real hosted stack, with clean demo data.

**Out (for now):**

- Phone-width and tablet checks, visual polish, copy edits and animation. The project rule "responsive by
  construction" still applies to new code (reuse the shared components), but no width-by-width pass.
- The `mobile/` Expo app.
- The optional extras in "Not planned" below.

## Where we are

- 255 API endpoints, 930 back-end tests passing. Every feature that exists has its API.
- Nearly every endpoint is called by a screen. Admin, landlord, tenant and public pages all exist.
- Built but never seen in a browser: admin design alignment, date display, the landlord overview, super
  admin maintenance moves, the authenticator-code step, alert stacking and timing.
- Email works over Gmail SMTP with an app password (confirmed 30 Nov 2026).

## Part 1: pages and features still missing

**Update 30 November 2026:** items 1 to 3 below are built and committed (API, tests and screens). Only the optional
detail pages (item 4) and a history section on the tenancy page remain.

Everything else already has a page. These are the gaps, in the order I would do them.

| #   | Feature                                                                               | Back end                                                                         | Page                                                          | Needed for the demo?                               |
| --- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------- |
| 1   | Rent and bond history, and an admin audit log                                         | New read endpoint(s) over `business_change_history` (1 to 2)                     | A history section on the tenancy page and an Audit log page   | Yes: it is the "who changed what" story            |
| 2   | Super admin acts for a party on corrections, removals and documents                   | About 9 to 12 endpoints, following how condition reports did it (`on_behalf_of`) | Buttons on the admin tenancy page, shown to super admins only | Yes: it is a rule already set in the project notes |
| 3   | Tenant adds a version to their own paper                                              | 1 endpoint                                                                       | A "New version" button on the tenant papers list              | Only if the demo shows tenant papers in depth      |
| 4   | Single-record detail pages (contact request, document, landlord property and tenancy) | None, the endpoints exist                                                        | One page each                                                 | No: lists already show the content                 |

The first two need the back end before any screen. Each follows the project rules: feature doc first
(`docs/features/`), service functions with tests, then screens that reuse the existing shared components.

### Not planned

Admin actions on contact requests and tradespeople, a tenant leaving or a landlord removing a tenant,
notification settings, changing email, landlords reporting maintenance themselves, tenant access to a
property's photos, and phone bans. Add any of them if the demo script needs it.

## Part 2: getting it hosted

| Piece            | Where                             | Notes                                                                                                                                                                                               |
| ---------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Database         | Supabase Postgres                 | Use the **session pooler** address on port 5432 with `DB_SSLMODE=require`. Free projects pause after about a week idle                                                                              |
| File storage     | Supabase Storage (private bucket) | Every file read and write already goes through Django's `default_storage`, so this is a settings change plus `django-storages[s3]`, switched on by an environment variable so tests keep local disk |
| Back end         | Render free web service, Docker   | A `Dockerfile` on `python:3.14-slim` pins the Python version. Start command runs `migrate` then `gunicorn`. It sleeps when idle, so add a health route and a free pinger                            |
| Redis (required) | Upstash free, `rediss://`         | Must be shared. Do not fall back to in-memory, throttles and lockouts would split per worker                                                                                                        |
| Web app          | Vercel, root directory `admin`    | Needs `API_BASE_URL`, `API_KEY` and the two `NEXT_PUBLIC_SUPABASE_*` values. Leave `WIREFRAME_ENABLED` off                                                                                          |

### Work I do

1. A feature doc `docs/features/deployment.md`.
2. `Dockerfile`, `.dockerignore` (keeps `.venv`, `media/`, `db.sqlite3` and `config/.env` out of the
   image), `render.yaml`, `gunicorn` and `django-storages` in `requirements.txt`.
3. The storage switch in `settings.py`, off unless a bucket is configured.
4. A small unauthenticated health route outside `/api/`.
5. Updated `.env.example` and README environment table.
6. A smoke test against real Supabase once you give me the pooler and storage values: `migrate`, then save,
   exists, open and delete through `default_storage`.
7. An idempotent `seed_demo` command (see Part 3).
8. A hand-off checklist listing every environment variable per host and how to generate each fresh value.

### Work you do

Create the Supabase project, Render service, Upstash database and Vercel project, and paste the keys into
each dashboard. Put the secrets in the host's settings, never in git. Fresh values are needed for
`DJANGO_SECRET_KEY`, `JWT_SIGNING_KEY`, `API_KEY` (the same on Render and Vercel), `MFA_ENCRYPTION_KEY`
(back it up, admin sign-in with an authenticator breaks without it) and `ADMIN_BOOTSTRAP_SECRET`.

### Settings that will otherwise bite

- `DJANGO_DEBUG=False`, `DJANGO_ALLOWED_HOSTS` includes the Render hostname, `WEB_APP_URL` is the Vercel URL
  (or emails link to `localhost:3000`), and `LOG_DIR` is empty (no log folder in the container).
- **Supabase exposes the `public` schema through its REST API.** Django's tables live there and the
  publishable key ships to the browser. Remove `public` from the exposed schemas, or switch the Data API
  off (the app only uses Supabase Auth), then confirm in the Security Advisor.
- Put Supabase, Render and Vercel in the **same region**. Some pages make five or more sequential API calls.
- Throttles use the first `X-Forwarded-For` entry. Behind Vercel and Render that may be one shared address,
  so check demo sign-ins don't throttle each other.
- Supabase storage S3 settings: endpoint `https://<ref>.supabase.co/storage/v1/s3`, path-style, `s3v4`,
  private bucket. If uploads fail with a checksum error, set `AWS_REQUEST_CHECKSUM_CALCULATION=when_required`.

### Decide before the demo

1. **Does the free Render plan allow outbound SMTP?** If not, the app-password setup will not send there.
   The Gmail API backend uses HTTPS and would work once its consent screen is published. I have not
   checked Render's current policy.
2. **Upload size.** Vercel limits request bodies (about 4.5 MB, to be checked) and uploads go through
   server actions, so keep demo files small.
3. **Cold start.** A sleeping back end can time out the first page. Ping it a minute before the demo.

## Part 3: demo data

An idempotent `python manage.py seed_demo` that builds a believable set from scratch:

- One super admin, one regular admin, two landlords, three tenants. Use plus-addresses of an inbox you
  own (for example `name+landlord@gmail.com`), because invitations send real mail.
- A few properties with units and photos, listed and unlisted.
- Tenancies in each state (invited, active, ended), with rent and bond changes.
- A maintenance issue in each status, a condition report in each state, a correction and a removal request
  waiting, and a few papers (confirmed, flagged, waiting).
- Photos and papers upload through `default_storage`, so they land in the Supabase bucket.

Do not copy the local database into Supabase. It holds real accounts and its file rows point at objects that
are not in the bucket.

## Part 4: the demo script and the walkthrough

One path per role, written down so the demo is repeatable:

- **Tenant:** sign in, see the tenancy, report a condition, report maintenance, confirm a paper, ask for a
  correction.
- **Landlord:** add a property and unit, invite a tenant, approve a report, publish a paper, answer a
  rent change.
- **Admin:** overview, decide a correction and a removal, review cases, bans, access control.
- **Super admin:** act for a party, read the audit log.

Walk each path in Chrome as that role, on the hosted stack, and fix what breaks. Record what was seen in the
feature docs, as the project rule requires.

## Part 5: handing the UI and UX work on

Leave a short list for whoever polishes it:

- Phone widths (320 px and up) have been checked for only a few screens.
- The design tokens and shared components live in `admin/components/common/` and `admin/constants/`.
- Dark mode is not built.
- Known visual debt: repeated page titles on some list pages, the "Last active" wording, and whatever the
  walkthrough in Part 4 turns up.

## Order of work

1. Feature docs for the missing pieces and for deployment.
2. Back end for items 1 and 2 above, with tests.
3. The pages for those items.
4. Deployment files and the Supabase smoke test.
5. The seed command.
6. Deploy, then the walkthrough as each role.
7. Hand-off list for the UI and UX person.

Items 3 and 4 in Part 1 are optional and slot in after step 3 if the demo script needs them.
