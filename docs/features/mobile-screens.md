# Mobile screens

## Status — 30 November 2026

Catalogue of every mobile screen: route, the web page it matches, who can use it, what it calls, and what state it is in. Update a row in
the same change as the screen. "Seen" means seen running in Chrome against the real back end on 30 November 2026.

## Goal

Let an agent or a person find what exists on mobile, where it lives and how it relates to the web app, without reading the code.

## How it works

| Screen          | Route (file)                                                  | Web page                                           | Who       | API                                                    | State                           |
| --------------- | ------------------------------------------------------------- | -------------------------------------------------- | --------- | ------------------------------------------------------ | ------------------------------- |
| Browse (home)   | `/browse` (`app/(tabs)/browse.tsx`)                           | `/properties`                                      | Everyone  | `GET public/listings/`                                 | Built, seen                     |
| Filters         | sheet on Browse (`components/app/listing-filters-sheet.tsx`)  | filters on `/properties`                           | Everyone  | same list, with `min_rent`, `max_rent`, `sort`, `type` | Built, not exercised            |
| Listing         | `/listing/[id]` (`app/(main)/listing/[id].tsx`)               | `/properties/[id]`                                 | Everyone  | `GET public/listings/<id>/`, photos                    | Built, seen                     |
| Request contact | sheet on Listing (`components/app/contact-sheet.tsx`)         | contact request on `/properties/[id]`              | Tenant    | `POST tenant/contact-requests/`, `GET` same            | Built, sheet not sent           |
| Log in          | `/login` (`app/(auth)/login.tsx`)                             | `/auth/sign-in`                                    | Guest     | `POST auth/sign-in/`                                   | Built, seen                     |
| Sign up         | `/sign-up` (`app/(auth)/sign-up.tsx`)                         | `/auth/sign-up`                                    | Guest     | `POST auth/sign-up/`, `POST auth/resend-verification/` | Built, role and validation seen |
| Forgot password | `/forgot-password` (`app/(auth)/forgot-password.tsx`)         | `/auth/forgot-password`                            | Guest     | `POST auth/forgot-password/`                           | Built, not sent                 |
| Tenancy         | `/tenancy` (`app/(tabs)/tenancy.tsx`)                         | `/tenant/tenancies/[id]` (part)                    | Tenant    | `GET tenant/tenancies/`, `.../<id>/`                   | Built, earlier version seen     |
| Alerts          | `/alerts` (`app/(tabs)/alerts.tsx`)                           | `/tenant/notifications`, `/landlord/notifications` | Signed in | `GET notifications/`, `POST .../read/`, `read-all/`    | Built, list seen                |
| Profile         | `/profile` (`app/(tabs)/profile.tsx`)                         | `/account`                                         | Signed in | `PATCH auth/profile/`, `POST auth/sign-out/`           | Built, seen                     |
| Log in gate     | in Tenancy, Alerts, Profile (`components/app/login-gate.tsx`) | none                                               | Guest     | none                                                   | Built, seen                     |

Not built yet: everything in phases 2 to 6 of [Mobile app](mobile-app.md), for example maintenance, papers, condition evidence,
housemates, rent change approval, my contact requests, and all landlord screens.

## Source locations

- Routes: `mobile/app/`. Feature pieces: `mobile/components/app/`. Per-area detail: [Mobile browse and listing](mobile-browse-rentals.md),
  [Mobile authentication](mobile-authentication.md), [Mobile tenancy](mobile-tenancy.md), [Mobile alerts and profile](mobile-alerts-and-profile.md).

## Not done

- Rows for phases 2 to 6 are added as those screens are built.
