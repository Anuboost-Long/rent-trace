# Account and onboarding

## Status — 30 November 2026

Shipped 11 November 2026. On 30 November the account page body moved into shared components so
tenants get it inside their own layout at `/tenant/account`, and the sections were put in cards on the
current type scale. Typecheck, lint and tests pass; the moved page has **not been seen in a browser**.

## Goal

A new Google user finishes setting up (names and role), and anyone signed in can
manage their own profile and password.

## How it works

- **Onboarding** (`/auth/onboarding`, `POST /api/auth/onboarding/`): shown after a
  first Google sign-in. Asks for first and last name (prefilled from Google's full
  name, both required) and whether the person is a **tenant** or a **landlord**.
  Admin can never be chosen. Email/password users give the same details in the
  sign-up form instead.
- **Where people land:** `homePathFor` sends a member to `/admin`, `/landlord` or
  `/tenant` by role, or to onboarding when they have none.
- **Account page:** `/account` for landlords and admins (sidebar shell), `/tenant/account` for
  tenants (tenant layout, see [Tenant area](tenant-area.md)). Both render the same content. A
  tenant who opens `/account` is redirected to `/tenant/account`. Links use `accountPathFor`.
  - **Profile:** edit first name, last name and phone number (blank clears it).
    Email can't be changed. Needs `accounts.update_profile`; admins must have
    finished two-step verification. Recorded in `account_access_history`.
  - **Security:** change password, with the option to log out of other devices.

## Source locations

- `back-end/accounts/`: onboarding and profile views and services.
- `admin/app/(app)/account/page.tsx` and `admin/app/tenant/account/page.tsx` (thin pages).
- `admin/components/account/`: `account-settings.tsx`, `profile-section.tsx`, `security-section.tsx`.
- `admin/app/auth/onboarding/`.
- `admin/hooks/form/useOnboarding.ts`, `useUpdateProfile.ts`, `useChangePassword.ts`.
- `admin/constants/audience.ts`: `homePathFor`, `accountPathFor`.

## Not done

- Email change (see [Authentication](authentication.md)).
