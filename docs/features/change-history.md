# Change history

## Status — 30 November 2026

API built (6 tests in `history/tests/test_list_change_history.py`). The admin **Audit log** page is built at `/admin/audit-log` (nav item, permission `history.view`) with a filter by kind and paging; typecheck and lint pass, **not yet seen in a browser**. A history section on each tenancy page is not built.

## Goal

An admin can read who changed what: property, unit, tenancy and condition-note edits, including the ones a super
admin made for someone else.

## How it works

- `GET /api/admin/change-history/` returns the rows of `business_change_history`, newest first, paged
  (`count / page / page_size / total_pages / results`). Optional filters: `entity` (`property`, `unit`,
  `tenancy`, `condition`) and `entity_id`.
- Each row: when, who did it, who they acted for (when a super admin acted), the action, what it was done to
  (a kind, an id and a readable label), why, and the old and new values of only the fields that changed.
- Permission `history.view`, held by admins. A person with no admin role gets 403.
- Reading it writes nothing, and rows are never edited or deleted.

## Source locations

- `back-end/history/`: `views.py`, `urls.py`, `resources/`, `services/`, `tests/`. Route added in `config/urls.py`.
- `back-end/accounts/migrations/`: a seed migration for `history.view`.

## Not done

- The admin screen (an Audit log page and a history section on the tenancy page).
- Account, role and ban history are separate tables and are not part of this list.
