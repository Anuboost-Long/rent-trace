# Admin app shell

## Status — 1 December 2026 (sidebar bell and toggle)

Desktop sidebar: the header's collapse toggle is now a bell linking to Notifications with a
small dot when there are unread notifications (the count shows only on the Notifications row). The collapse toggle is full size (32px) and floats over the top right edge of the account chip (not inside it); only the chip has a
background. Collapsed, the toggle stacks above the avatar inside that same background. The
Notifications row is back in the scrolling menu (no longer pinned). The phone drawer keeps its close
button. Type-checked and linted; not seen in a browser.

## Status — 1 December 2026 (date picker overlay)

The month calendar on DateInput is `position: fixed`, so it overlays a confirm dialog instead of
stretching the dialog. Checked on the admin new-tenancy form in Chrome; evidence and condition
dialogs use the same input.

## Status — 30 November 2026 (collapsed account menu)

The account dropdown keeps labelled rows (Account settings, Log out) when the sidebar is collapsed;
it no longer switches to icon-only. Checked in Chrome as an admin: expanded and collapsed both show the labels.

## Status — 29 November 2026 (page transitions)

Signed-in pages fade in their route content over 320ms; the sidebar stays in place. The previous page is not retained over the loading skeleton. The transition is disabled when reduced motion is requested. Navigation behavior and URLs are unchanged. The Accounts list-to-detail and return links were checked in the browser; the overlap fix still needs a browser check.

## Status — 25 November 2026

Layout changed 29 November 2026: **no top bar on desktop.** Each page owns one header row (`PageHeader`:
title and description on the left, the main action on the right). On phones a slim bar remains with the
menu button, the RentTrace mark and, for landlords, the bell. The sidebar bottom is one account chip that
opens a menu (email, MFA status, Account settings, Log out). On desktop the sidebar header holds the brand and the collapse toggle (stacked under the logo when collapsed); the role (Admin, Landlord) shows as a small caption under the app name; landlords and admins reach notifications through a **Notifications** row pinned below the scrolling menu (so it stays in view on short screens) that shows the unread count (a dot when the sidebar is collapsed). Pinned rows come from `pinned: true` on a nav item. Not seen in a browser. The phone top bar still has the bell dropdown for landlords.
Seen in Chrome as an admin (desktop and phone width); the landlord Notifications item and its unread badge were not re-viewed in a browser.
This departs from the Figma frames, which have a top bar with the title, an MFA pill and an avatar.

Restyled to the Figma design on 25 November 2026 (see
[Admin design alignment](admin-design-alignment.md)): type-checked and linted, not yet seen in a
browser.

Shipped 11 November 2026; the `(site)` route group was added after it and is in
progress (see [Public listings](public-listings.md)). On 13 November the four sidebar
layouts became one shared layout (below); that change is type-checked but not yet clicked through.

## Goal

One Next.js app serves tenants, landlords and admins, each with its own area,
navigation and permissions, built from shared components.

## How it works

- **Three audiences:** `/tenant` (site header and tabs), `/landlord` and `/admin` (sidebar
  shell). Routes and nav items live in `constants/web-routes.ts` and `constants/navigation.ts`.
- **One sidebar shell for the whole signed-in app.** `/admin`, `/landlord`, `/account` and
  `/invitations` live in the route group `app/(app)/` (the group does not change any URL). Its one
  layout (`audience-layout`) checks the person is signed in and renders the sidebar and navbar
  **once**. The shell stays mounted as you move between those sections, so collapsing the sidebar
  holds on every page; the collapsed choice is also kept in the `sidebar_collapsed` cookie for the
  next visit. The nav items follow the section in the URL (`/admin` shows the admin nav,
  `/landlord` the landlord nav; `/account` and `/invitations` show the nav for the person's own
  audience). `/admin` and `/landlord` each have a small layout that only checks the person belongs
  there and sends them home if not (`components/layout/require-audience.tsx`); it renders no
  shell. No page renders the sidebar itself.
- **Look (25 Nov 2026):** the admin sidebar is navy (`bg-admin`) with a white "R" logo, the
  RentTrace name and an `ADMIN` tag; the landlord sidebar uses the same layout in white. The
  sidebar footer has an account button (avatar, name, email, chevron) with the menu opening
  directly above it, an icon-only **Collapse sidebar** at the top right of that button, and
  labelled menu rows (Account settings, Log out) whether the sidebar is collapsed or expanded. When
  the sidebar is collapsed the menu keeps that width and overlaps the page. **Log out** is shown in red, asks first
  ("Log out?"), and only signs out if they confirm. The top bar shows the active nav item's name as
  the page title, an "MFA verified" badge once the admin has entered their code, and an initials
  avatar linking to `/account`. On a small screen the top bar has a **Menu** control that
  opens the same sidebar as a full-height drawer: the links scroll, the profile and **Log
  out** stay at the bottom, and an icon closes the drawer. Content sits on the light grey
  `bg-subtle` background.
- **Admin menu:** Overview, Accounts (`/admin/users`), Team and permissions (`/admin/access`), then
  an **Operations** group with the admin screens that are not in Figma: Properties, Tenancies,
  Contact requests, Tradespeople, Maintenance, Bans, Access tokens and Notifications. The admin
  top bar has no notification bell; Notifications is in the menu instead.
- **Detail pages** put a bordered **Back** button on its own line with the breadcrumb trail beneath
  it, so the control and the trail can be told apart at a glance.
- **Permissions in the UI:** the `Can` component shows or hides controls from the
  signed-in user's effective permissions. The back end still enforces them.
- **Shared components** (`components/common/`): button, text, select, check,
  radio, text-area, combobox and date inputs (the date input is our own month
  calendar, not the browser's; it keeps its value in a hidden field and takes a
  `min` date; the calendar overlays its field and any dialog behind it), data table with pagination, confirm
  dialog, loading host, modal, spinner and skeletons.
- **Loading:** a global loading state (`useLoading`, `api/services/loading/`)
  plus route-level `loading.tsx` skeletons.
- **Loading skeletons** match the page they stand in for (`components/layout/page-skeletons.tsx`):
  `ListSkeleton` (filter bar and rows), `DetailSkeleton` (breadcrumb, title, label/value rows, a
  people section), `FormSkeleton` (labelled fields and a button), `DashboardSkeleton`,
  `CardsSkeleton` and `HomePanelSkeleton` (tenant pages). Where a page already shows its title
  outside the loading boundary the skeleton has no title of its own; pages that load whole
  (detail and edit pages) include one. The generic `ContentSkeleton` is only for route-level
  `loading.tsx` files, where the page shape is not known. Public site skeletons live in
  `components/site/skeletons.tsx` (home, results grid, listing detail).
- **API layer:** `api/api-config.ts`, `api-helper.ts` and one `serve-action.ts`
  per area; the API key and tokens stay on the server. Server-side errors are
  normalised in `utils/server-side-error-handler.ts`, and an invalid API key is
  handled in `utils/api-key-failure.ts`.
- **Tools:** `/tools/random`, a random value generator.
- The tenant and landlord home, tenancies and maintenance pages are placeholders
  for now.

## Source locations

- `admin/components/layout/`, `admin/components/common/`.
- Brand: `admin/components/common/brand-logo.tsx` draws the RentTrace logo from `admin/public/brand/`
  (wordmark in the site header and footer; emblem in the sidebar and sign-in card). The browser icon
  (`app/favicon.ico`, `app/icon.svg`), `app/apple-icon.png` and `app/manifest.ts` (PWA icons in
  `public/pwa-*.png`) come from the brand pack. The pack's `favicon.ico` used non-RGBA frames that
  Next.js rejects, so the `.ico` here is regenerated from `icons/256x256.png`. Seen in Chrome on a
  production build: the site header logo and the sign-in emblem; icon, apple icon and manifest
  endpoints answer 200. **Not seen:** the sidebar emblem (admin white, landlord blue) and the tab icon.
- `admin/components/common/tab-bar.tsx`: shared tab strip whose underline slides to the active tab
  (used by the tenant nav and the access sections; no animation under reduced motion). Seen working
  in Chrome on the tenant nav 26 Nov 2026.
- `admin/components/common/tab-content.tsx` with `app/tenant/template.tsx` and
  `app/(app)/admin/access/template.tsx`: page content slides in from the right when the new tab is
  further along, from the left when it is earlier (CSS in `app/globals.css`). Direction logic checked
  in Chrome; the slide itself not yet seen, because the running dev server served stale CSS.
- `admin/constants/`: `web-routes.ts`, `navigation.ts`, `audience.ts`, `roles.ts`.
- `admin/api/`: `api-config.ts`, `api-helper.ts`, `services/`.
- `admin/app/`: `layout.tsx`, `loading.tsx`, `tenant/`, `(site)/`, `tools/`, and `(app)/` with
  `layout.tsx`, `landlord/`, `admin/`, `account/`, `invitations/`.
- `admin/hooks/`, `admin/types/`, `admin/utils/`.

## Not done

- Tenant and landlord dashboards, tenancies and maintenance screens have no real
  content yet. The admin overview dashboard is real; see [Admin overview](admin-overview.md).
