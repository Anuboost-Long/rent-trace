# Audit log

## Status — 1 December 2026

Shipped. API, permission, admin page and the account page's Change history card are built. Back end:
4 tests (`history/tests/test_list_audit_entries.py`); ruff, the migration check and OpenAPI
validation pass. Seen in a browser on 1 December 2026 (web system test retest, case OPS-07): a
suspend and reactivate with reasons, and a role edit, appeared with actor, time, reason and changed
values; search and the Accounts/Roles filter worked; a limited admin without the permission was
refused and saw neither the menu item nor the card.

## Goal

Admins with `audit.view` can see who changed an account or a role, when, why, and what changed,
without reading the database.

## How it works

- `GET /api/admin/audit/` (permission `audit.view`, admin-only, given to the built-in Admin role)
  lists `account_access_history` and `role_change_history` together, newest first, paged with
  `PagePagination`.
- Each entry: `id` (source and row id), `source` (`ACCOUNT` or `ROLE`), `at`, `actor_id`,
  `actor_name`, `target_id`, `target_name`, `target_detail` (email or role code), `action`,
  `reason`, `before_values`, `after_values`.
- Filters: `q` (person, email, role, action, reason or admin), `source`, `user_id` (one person's
  account history; role rows are left out).
- Values whose key looks secret (`password`, `secret`, `token`, `hash`, `code`) are never returned.
- Admin page `/admin/audit` (menu: Operations → Audit log): search, "What changed" filter, entries
  with a link to the person or role and a **Changed values** before/after table, pages.
- The account page shows the latest five changes to that account in a **Change history** card,
  with a link to the full log. The card is hidden for admins without `audit.view`.

## Source locations

- Back end: `history/views.py`, `history/urls.py`, `history/services/list_audit_entries.py`,
  `history/dtos/audit_query.py`, `history/resources/audit_entry.py`
- Back end: `accounts/models/access.py` (`audit_rows`, `matching`), `accounts/seeds/permissions.py`,
  `accounts/migrations/0017_seed_admin_audit_permission.py`, `config/urls.py`
- Admin: `app/(app)/admin/audit/page.tsx`, `audit-filter.tsx`, `components/audit/audit-list.tsx`,
  `components/audit/user-change-history.tsx`, `api/services/audit/serve-action.ts`,
  `types/audit/models.ts`, `constants/navigation.ts`

## Not done

- `business_change_history` (properties, units, listings, reviews) is not in this log yet.
- Edits to the permission catalogue have no history table, so they can't appear.
- Role edits made from the role form record an automatic reason ("Updated by admin N"); the form
  doesn't ask for one.
