# Admin overview

## Status — 1 December 2026 (responsive admin dashboard)

Queue rows wrap the oldest item's title and location. Operational alerts link
to the relevant screens, and recent activity follows the trend and status
sections in reading and keyboard order. The populated sample dashboard fit at
320, 768 and 1440 pixels without page-wide horizontal scrolling.

## Status — 1 December 2026 (landlord overview layout)

Landlord attention rows show the number, action and full explanatory text at
phone width. Rows with work waiting use the brand background and all rows keep
their existing destination and order. The portfolio card separates property and
unit totals and offers property creation when the portfolio is empty and the
landlord has permission. Recent updates have distinct empty and failed states
and still load when the portfolio summary fails. Typecheck and scoped lint pass.
The populated sample dashboard fit at 320, 768 and 1440 pixels. Live API and empty or failed states have not been verified in the browser.

## Status — 29 November 2026 (dashboard rework)

The admin overview is now a working dashboard, built from real data. Back end: 3 new `overview` tests
(13 pass), ruff, system check, migration check and OpenAPI validation are clean. Admin: typecheck, lint and
unit tests pass. Seen in Chrome at desktop width as a regular admin and at 390px and 1024px for sideways scroll.
The phone layout (390px) was walked top to bottom in Chrome as a super admin: queue, KPI cells, chart (dates every third week, tabs in a 2 by 2 grid), status bars and history all fit with no overhang.

- **API:** `GET /api/overview/` gains `weekly` (the Monday of each of the last 12 weeks, plus one count per week
  for new accounts, new tenancies, maintenance issues reported and cases raised; each series is `null` without
  its permission: `accounts.view`, `tenancies.admin_view`, `maintenance.admin_view`, `reviews.admin_review`)
  and `maintenance` (issues by status, `maintenance.admin_view`). Both are `null` for a landlord.
- **Needs you:** the four admin queues (review cases, document cases, corrections, removal requests) with a
  count, the oldest waiting item and how long it has waited (amber after a week), each linking to its queue,
  and one hero figure for the total. The greeting says "3 items need a decision" or "Nothing is waiting for you."
- **The last four weeks:** four stat cells (new accounts, new tenancies, issues reported, cases raised), each
  with the four-week total, the change against the four weeks before, a 12-week sparkline and a note. Green or
  amber depends on whether more is good. Anything that needs a look (suspended accounts, bans, waiting invitations,
  tenancies ending soon) is one sentence under the cells.
- **Week by week:** a column chart of one metric at a time (tabs), bars at most 24px with rounded tops, a hover and
  keyboard tooltip, the current week lighter, and a table of every series under "View as table".
- **Where things stand:** tenancies and maintenance issues by status as segmented bars. The five-step blue ramp
  passed the dataviz validator (lightness, step gaps, light-end contrast, single hue).
- **Recent admin actions** moves to the end on phones.

Not done: a date range control, the Figma "Email delivery" panel, and weekly trends for the landlord overview.

## Status — 25 November 2026 (Figma layout, earlier)

Laid out as the Figma Overview (see [Admin design alignment](admin-design-alignment.md)).
Type-checked and linted; **not seen in a browser yet.** The API is unchanged.

- `/admin` now opens straight on the dashboard. The menu grid and its `?view=` toggle are gone.
- At the top is a greeting: "Good morning / afternoon / evening, {first name}". It shows
  "Welcome" until the browser knows the time of day.
- **Four stat cards**, each linking to its list. A card is left out when its block is `null`.
  - Admin: Suspended accounts (out of all accounts), Active bans, Invitations waiting (with the
    expired count) and Tenancies ending soon (next 60 days).
  - Landlord: Properties (with units), Active tenancies, Invitations waiting and Tenancies ending
    soon.
- **Tenancies** card: the active count and the bar of all statuses, with "See all". The users,
  properties and units totals no longer have a row of their own; they appear inside the cards.
- **Recent Admin actions**: the activity entries as a timeline (who did what to whom, and when).
- Not shown, because the API has nothing for it yet: the Figma "Needs you" queue (cases,
  removal requests) and "Email delivery".

## Status — 16 November 2026

Landlord overview added 16 Nov 2026: back end has 2 new tests (pass), admin typecheck and
lint pass. Walked through in Chrome the same day as the test landlord: figures matched the
database and "See all" opened the landlord tenancy list. Non-zero "needs attention" counts were
not seen in the browser (the test data has none).

Built. Back end: 8 tests pass (`back-end/overview/tests/`). Walked through in
Chrome on 12 November 2026 as the super admin: the blocks render with real figures
and match the lists (a new draft tenancy raised the total, a lifted ban left the
active-bans count at 0).

## Goal

An admin opens `/admin` and sees how the platform is doing from
real numbers, and what needs a follow-up.

## How it works

- `GET /api/overview/` is open to any admin (not landlords or tenants). Each block
  comes back only if the person holds the permission that shows it; otherwise it is
  `null` and the screen leaves it out.
- **Tenancies** (`tenancies.admin_view`): count per status (draft, pending, active,
  ended, cancelled); active tenancies ending in the next 60 days; invitations still
  waiting for an answer; invitations that expired without one. Revoked and
  accepted invitations are not counted.
- **People** (`accounts.view`): users, and how many are suspended. Deleted accounts
  are not counted.
- **Properties** (`properties.admin_view`): properties and units, not counting
  deleted ones.
- **Bans** (`bans.view`): bans that are in force now.
- **Recent activity** (`accounts.view`): the latest six entries in the account
  history: who changed which account and when.
- The headline number is the count of active tenancies; the bar shows all
  statuses.

## Landlord overview

Reworked 1 December 2026 to put what needs doing first. Admin typecheck, lint and unit tests pass and
ruff is clean. **Not run:** the 2 new back-end tests (the leftover `test_renttrace` database needs a
"yes" at the prompt) and **not seen in a browser**, including phone width.

- `/landlord` opens with a line under the greeting ("3 things need your attention" or "Nothing needs your
  attention."), then **Needs your attention**: four rows with a count, a hint and a link: open maintenance
  issues (reported, acknowledged, in progress), contact requests to answer, invitations waiting, and
  tenancies ending in 60 days. A row with nothing waiting stays, greyed, so the list doesn't jump.
- Below it: **Portfolio** (properties and units, "See all"), **Where things stand** (tenancy and
  maintenance status bars, the same piece the admin overview uses) and **Recent updates** (the latest
  five notifications, "See all" to the notifications page). Two columns from `lg`, one on phones.
- `GET /api/landlord/overview/` is for landlords only (admins and tenants get 403). Same shape as the
  admin endpoint. **Properties** (`properties.view`), **Tenancies** (`tenancies.view`) and **Maintenance**
  (`maintenance.view`, issues on the landlord's own properties) are filled in; the new
  **`contact_requests`** (`contact_requests.respond`) is the number of pending requests on their
  properties (an integer, `null` for admins). People, bans, activity and weekly figures are `null`.
- Invitation counts cover only invitations on the landlord's own tenancies.
- Not done: filters on the links (they open the full lists), and weekly trends for landlords.

## Source locations

- Back end: `back-end/overview/` (`GET /api/overview/`); named queries in
  `TenancyQuerySet`, `TenancyInvitationQuerySet` and `AccountAccessHistoryQuerySet`.
- Landlord: `back-end/overview/landlord_urls.py`, `LandlordOverviewView` in `views.py`,
  `get_landlord_overview` in `services/get_overview.py`; page `admin/app/(app)/landlord/page.tsx`.
- Admin: `admin/components/overview/dashboard.tsx` (shared by both areas), `greeting.tsx`, `admin/api/services/overview/`,
  `admin/types/overview/models.ts`, `admin/constants/overview.ts`.

## Not done

- Maintenance, landlord verification and disputed rent figures: those modules have
  no data yet, so the old sample counts were removed instead of faked.
- Activity covers account history only. Property and tenancy changes are now written to
  `business_change_history`, but the overview does not read it yet.
- Month-on-month change and any chart over time.
