# Tenant area

## Status — 1 December 2026 (footer)

The site footer is now audience-aware. A tenant sees a **Your rentals** column (Tenancies, Contact
requests, Maintenance, from `Navigation.tenant`) and a **RentTrace** column (Browse rentals,
Notifications, Account settings), under a copyright line. Guests and landlords keep their links, now
under headings. Links are 36px tall, columns wrap in two on phones, and the links area holds its space
while loading. Type-checked and linted; **not seen in a browser**.

## Status — 30 November 2026

In progress. Layout and tabs walked through 14 November. On 30 November tenants got their own
account settings page (`/tenant/account`) inside this layout; typecheck, lint and tests pass, but it has
**not been seen in a browser as a tenant yet**.

## Goal

A signed-in tenant stays inside the same site they browse as a visitor: the same
header and footer, with their own sections for tenancies, contact requests and
maintenance. It should feel like the rental site, not like the admin dashboard.

## How it works

- Everything under `/tenant` uses the **site layout** (header with "Browse rentals",
  account menu, footer) instead of the sidebar shell that admins and landlords use.
- A row of tabs under the header switches between the tenant's sections: Overview,
  Tenancies, Contact requests, Maintenance. The tab for the current page is marked.
  Tabs scroll sideways on a narrow screen.
- Page content sits in the same centred column as the public pages.
- Only tenants may open `/tenant`. Anyone else is sent to the home page. A tenant
  who still has to enrol or verify two-step sign-in is sent to that step first.
- The signed-in person is available to client components, so `Can` and the contact
  request buttons work as before.
- **Account settings stay in this layout.** "Account settings" in the header's account menu and in
  the footer opens `/tenant/account`: the same profile, picture, account details and password form
  as `/account`, under the same header, tabs and footer. No tab is marked on that page. A tenant
  who opens `/account` (an old link or bookmark) is redirected to `/tenant/account`, so they never
  land in the sidebar shell.
- **Account menu** (header): Account settings and Log out, each with an icon. Log out is red and
  asks "Log out?" first, the same dialog as in the sidebar shell. On public pages the menu also offers
  "Go to Tenant area" (or Landlord / Admin area, or "Finish setting up" for someone with no role
  yet); it is hidden inside the person's own area, where the tabs already lead everywhere. It stays
  on public pages because the header's role link is hidden on phones.

## Source locations

- `admin/app/tenant/layout.tsx`, `admin/components/layout/tenant-layout.tsx`,
  `admin/components/layout/tenant-nav.tsx`, `admin/components/layout/user-provider.tsx`.
- Tabs come from `Navigation.tenant` in `admin/constants/navigation.ts`.
- `admin/app/tenant/account/page.tsx`; the page body is `admin/components/account/account-settings.tsx`.
- `admin/constants/audience.ts`: `accountPathFor` (tenant → `/tenant/account`, everyone else → `/account`),
  used by `admin/components/site/site-header.tsx` (account menu) and `site-footer.tsx`.

## Not done

- Overview and Tenancies are built ([Tenant tenancies](tenant-tenancies.md)), and so is Maintenance
  ([Maintenance](maintenance.md)).
- Landlords still use the sidebar shell.
