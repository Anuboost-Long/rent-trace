# Access control: permissions, roles and grants

## Status — 30 November 2026 (permission and grant flow)

The permission editor groups identity and access settings. Permissions and Grants return links lead to their tabs in the shared workspace. The permission detail layout and Back link were checked in a desktop browser; grant navigation and saving changes have not been walked through. Admin typecheck and lint pass.

## Status — 30 November 2026 (role editor and pagination)

Role detail and creation screens return to the Roles tab in the shared workspace via Back, breadcrumbs, Cancel, and successful saves. The role editor separates role details from permissions and groups permissions into animated, expandable areas. The Roles and Permissions tables use bounded server-side pages while full catalogues remain available to editing forms. All 55 access tests, the admin typecheck and lint pass; the role page and its expand/collapse controls were checked in a desktop browser. Saving changes and pagination through the browser have not been verified.

## Status — 29 November 2026 (team page redesign)

The four top-level access sections now share one workspace and switch in place without a page navigation, with a sliding active indicator and directional panel transitions (disabled for reduced motion). Direct links to existing section and detail URLs remain available. Roles and Permissions tables are being changed to use database-backed pagination, while existing full-catalogue APIs remain available for editors. Acceptance: page controls retrieve bounded, stable pages and existing catalogue consumers continue working. All four access sections now have clearer section headings and context. Roles and Permissions use linked rows; Grants has a grouped filter and integrated pagination. The admin permission editor groups switches by area, and permission details list role assignments separately. Existing actions and access rules remain unchanged. The admin team list now emphasizes identity, access scope and two-step sign-in without long permission chips. Each person still links to their existing permission editor; inaccessible permission data is shown as unavailable. All four lists and the grouped editor were seen in a desktop browser; narrow screens, creation forms, role and permission detail flows, and saving or revoking changes have not been walked through. Typecheck and lint pass.

## Status — 25 November 2026 (Team and permissions, Figma look)

The admin screens became **Team and permissions**, as in Figma (see
[Admin design alignment](admin-design-alignment.md)). Type-checked and linted; **not seen in a
browser yet.** No back-end change.

## Status — 12 November 2026

Shipped 11 November 2026. Not re-verified when this was written. A person can
hold several admin roles, roles can inherit, and the rule below applies to every
write.

## Goal

Super admins and delegated admins decide who can do what, without code changes.

## How it works

- **The rule:** you can't give or act on what you don't hold. The super admin
  (`is_top_level_admin`) passes it.
- **Permissions** (`module.action`, lower case): add, rename, change
  `is_admin_only`, deactivate. Codes can't change or be deleted. `accounts` and
  `access` codes are always admin-only. A permission can't become admin-only while
  a tenant or landlord role or person holds it. See who holds one, through which
  roles, and by individual grant.
- **Roles:** built-in (`TENANT`, `LANDLORD`, `ADMIN`) and custom admin roles with
  a name, description, parent and permissions. Permissions inherit from the
  parent. Built-ins can't be deactivated or given a parent. Cycles and chains
  over 5 levels are refused.
- **Members:** add or remove people from an admin role. An admin always keeps at
  least one admin role.
- **Individual grants:** grant a permission to one person with a required reason;
  revoke it (switched off, not deleted); re-granting reactivates it.
- **History:** role changes go to `role_change_history`; grant changes to
  `account_access_history`.
- Everything needs `access.manage`.

Admin screens ("Team and permissions", `/admin/access`), with four tabs:

- **Admins** (`/admin/access`, the default) lists everyone holding an admin-kind role:
  - name and email, with "(you)" on your own row
  - up to six permission chips, then "+ N more"; "All permissions" for a super admin
  - MFA: On, or "Setup pending" if no authenticator is set up
  - last sign-in

  It loads each admin's detail and permissions one by one, which is fine for a small team.
  Clicking a row opens **Edit permissions** (`/admin/access/admins/<id>`):
  - a switch for each active admin-only permission
  - a permission that comes from a role is on and locked
  - a required reason
  - saving sends one grant or revoke per changed permission, each with that reason (revokes now
    pass the reason too)
  - read-only on your own account and on a super admin

- **Roles** (`/admin/access/roles`, moved from `/admin/access`): role list, create and edit with
  members.
- **Permissions:** permission list, create and edit.
- **Grants:** grant list, create and revoke.

## Source locations

- `back-end/access/`: `/api/access/`.
- `admin/app/(app)/admin/access/`: `page.tsx` and `admin-team.ts` (Admins tab), `admins/[id]/`
  (Edit permissions), `permissions/`, `roles/`, `grants/`,
  `role-editor.tsx`, `revoke-grant-button.tsx`.
- `admin/hooks/form/useAdminPermissions.ts`, `useGrantForm.ts`, `useGrants.ts`, `usePermissionForm.ts`,
  `useRoleEditor.ts`, `useRoleMembers.ts`.
- `admin/api/services/access/serve-action.ts`, `admin/types/access/models.ts`,
  `admin/utils/user-permissions.ts`.
