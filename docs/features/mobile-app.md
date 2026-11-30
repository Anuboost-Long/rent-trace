# Mobile app

## Status — 30 November 2026

First slice built 30 November 2026: foundation, sign-in, forgot password and the four tenant tabs. Typecheck, lint and an iOS
bundle export all pass. Seen in Chrome (Expo web build, dark theme) through a local CORS proxy, signed in as a tenant against the real back end: log in
(empty-form errors, unreachable-server error), Home, Tenancy, Alerts and Profile with real data. That walk-through found and fixed
the People row (it read the wrong field names). **Not exercised:** mark read, mark all read, saving the profile, the theme switch,
log out, forgot password with a real send, the light theme, and a phone. The iOS simulator showed the light login screen with
the brand logo.

## Goal

Tenants, then landlords, use RentTrace on iOS and Android with the same records and actions as the web app. The screen
list to reach parity is in [Mobile tenant and landlord inventory](mobile-tenant-landlord-inventory.md). The visual
reference is the RentTrace design export (tenant screens T1 to T10, landlord screens L1 to L6).

## How it works

**Structure.** `mobile/` follows the layout of the Infinity mobile app: `app/` (Expo Router), `api/`
(`api-config.ts`, `api-helper.ts`, `store.ts`, `services/<area>/{action,jotai}.ts`), `@types/<area>/type.ts`,
`components/` (`input`, `button`, `common`, `header`, `skeleton`), `constants/`, `core/theme/`, `hooks/`,
`navigation/root-navigation.tsx`, `utils/`. The `@/` import alias points at the project root.

**Global setup, as in Infinity.**

- **State:** one Jotai `store`, with an atom per area next to its actions (`api/services/persist/jotai.ts`, `auth/jotai.ts`).
- **Storage:** `StorageUtil` over AsyncStorage for non-secret settings (`StorageKeys`). Sign-in tokens go in
  `expo-secure-store` instead of AsyncStorage, which is the one deliberate difference.
- **API calls:** `ApiService` wraps axios, adds `Authorization: Bearer`, `X-API-Key` and the client name, refreshes an expired
  access token once, and returns `{ data, meta }` or an `Exception`. Screens call `handleXxx` functions in `api/services`.
- **Inputs:** `LabelInput` (label above, error below, show/hide for passwords), `Button`, `FieldError`, a shared alert and
  loading modal.
- **Config:** `EXPO_PUBLIC_API_BASE_URL` and `EXPO_PUBLIC_API_KEY` in `mobile/.env.local` (git-ignored, see `.env.example`). The
  key is the back end's `API_CLIENT_KEYS` entry for `mobile`.

**Design.** Colours, logo and icons come from the RentTrace brand pack (`RentTrace-Brand-Assets`): primary `#0B4298`, navy text
`#102749`, background `#F3F7FC`, and for dark mode `#80B4FF` on `#102039`. The wordmark (light and white versions), app icon, Android
adaptive icon and light and dark splash are in `mobile/assets/images/`. The reference is kept where it works: blue accent, grey surface, white bordered cards, four tabs (Home, Tenancy,
Alerts, Profile), plain status pills. Changes made on purpose:

- Home leads with what is new for the tenant; the tenancy card is a single tap target, so the duplicate "Open tenancy" button and the
  repeated card on the Tenancy tab are gone.
- The reference's 2 by 2 grid of equal records cards is not copied. When those screens are built it becomes one grouped list with
  dividers and 48 pt rows. Lists in this slice already use that grouped style.
- One accent. The reference's purple "needs review" pill becomes the navy tint; green stays for done.
- Text never drops below 12 pt and secondary text meets 4.5:1 contrast. Touch targets are at least 44 pt.
- A dark theme (the reference has none). The user's choice (system, light, dark) is saved.
- Status dots only where they show real state.

**This slice.**

- **Sign in** (email and password, error states from the API), **Forgot password** (request the email), sign-out.
- **Home:** greeting, tenancy card (with a switcher when there is more than one tenancy), "New for you" (unread alerts, newest
  three) and "Recent activity" (alerts already read).
- **Tenancy:** the tenancy card, landlord, reference, join date, people and the condition notes the landlord shares. The records
  list from the reference (condition evidence, papers, maintenance, history) is left out until those screens exist, so no row
  leads nowhere.
- **Alerts:** grouped by day, unread marked, tap to mark read, "Mark all read".
- **Profile:** name, phone, theme, sign out.

## Source locations

- `mobile/app/`: routes (`(auth)`, `(tabs)`; a `(main)` group for detail screens comes with the first one).
- `mobile/api/`: client, store and per-area services.
- `mobile/core/theme/`, `mobile/components/`, `mobile/constants/`, `mobile/utils/`.
- `mobile/.env.example`, `mobile/assets/images/` (brand icons and logo).
- Typed routes are off (`experiments.typedRoutes` in `app.json`) because the generated route types did not pick up the new screens;
  `NavigationHelper` takes plain paths, as in Infinity.

## Not done

- Sign up (with the invite link), email verification and the reset link opening in the app, Google sign-in, two-step sign-in.
- Maintenance, condition evidence, papers (confirm or flag), corrections, rent change approval, housemates, public browsing,
  contact requests, landlord screens.
- Opening email links in the app (needs the web app hosted and link settings on both sides).
- Push notifications; the alerts list is fetched when the screen opens.
- Running on a simulator or phone. Note: the Expo starter's `reset-project` script is removed; it wrote a blank `src/app` that Expo Router
  picks over `app/`.
- Running on a phone. The simulator uses `http://localhost:8000/api`; a phone needs this computer's address and the back end
  started with `python manage.py runserver 0.0.0.0:8000`. The Expo web build cannot call the API from a browser on its own (the
  back end has no CORS headers); it needs a proxy.
- Sign in is for tenant accounts only; a landlord or admin account sees "This app is for tenants for now".
