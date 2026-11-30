# Mobile app

## Status — 30 November 2026

Phase 1 is built: foundation, design system, public browsing, listing detail, contact request, log in, sign up (Tenant or
Landlord), forgot password, and the Tenancy, Alerts and Profile tabs. Typecheck and lint pass and an iOS bundle exports. Seen in
Chrome (Expo web build, through a local CORS proxy, against the real back end): Browse with real listings and photos, listing
detail, log in and return to the listing, the guest gates, sign-up role choice and its validation, log out. **Not exercised:** the
filters sheet, sending a contact request, creating an account and verifying email, forgot password with a real send, marking alerts
read, saving the profile, the fade transitions and haptics, the light theme, and any phone or simulator beyond the log in screen.
Phases 2 to 6 below are not started. The screen-by-screen state is in [Mobile screens](mobile-screens.md).

## Goal

Tenants and landlords use RentTrace on iOS and Android with the same records and actions as the web app, without the admin side.
Browsing rentals needs no account. The checklist of what the web app does is
[Mobile tenant and landlord inventory](mobile-tenant-landlord-inventory.md); this document says how the app is built and what is done.

## How it works

### Structure

`mobile/` follows the Infinity mobile app. The `@/` alias points at the project root.

- `app/`: Expo Router routes. `(tabs)` (Browse, Tenancy, Alerts, Profile), `(main)` (pushed screens, today `listing/[id]`),
  `(auth)` (log in, sign up, forgot password, shown as a modal). `index` redirects to Browse.
- `navigation/root-navigation.tsx`: the root stack. Loads saved settings and tokens, then hides the splash screen.
- `api/`: `api-config.ts` (endpoints), `api-helper.ts` (`ApiService`), `store.ts` (the Jotai store), `services/<area>/{action,jotai}.ts`.
  Areas: `persist`, `auth`, `listing`, `contact`, `tenancy`, `notification`, `activity`.
- `@types/<area>/type.ts`: API shapes. `components/`: `button`, `common`, `header`, `input`, `bottomsheet`, `skeleton`, `app` (feature
  pieces). `constants/`, `core/theme/`, `hooks/`, `utils/`.

### Global setup

- **State:** one Jotai store, an atom per area next to its actions. Screens read atoms with `useAtomValue`; actions write them.
- **Storage:** `StorageUtil` over AsyncStorage for settings (theme, profile). Tokens go in `expo-secure-store` (AsyncStorage on web, where
  there is no secure store).
- **API calls:** `ApiService` wraps axios. It adds `X-API-Key` and the bearer token, refreshes an expired access token once, and returns
  `{ data, meta }` or an `Exception` (`isException` tells them apart). Screens call `handleXxx` functions, never axios.
- **Config:** `EXPO_PUBLIC_API_BASE_URL` and `EXPO_PUBLIC_API_KEY` in `mobile/.env.local` (git-ignored; see `.env.example`). The key is the
  back end's `API_CLIENT_KEYS` entry for `mobile`.

### Navigation

- Browse is the base and works for guests. **Guests** see Browse, and Tenancy, Alerts and Profile show a "Log in to continue" screen
  (`LoginGate`) while the tab bar stays. **Tenants** get all four tabs. **Landlords** get Browse, Alerts and Profile for now.
- Log in and sign up open as a modal over the app and return the person to where they were (a `redirect` parameter, for example the
  listing). `NavigationHelper.authNavigate` sends a guest to log in and back.
- **Headers are rendered by the navigators**, not drawn inside screens: `components/header/header.tsx` for stacks (back or close, title
  from `options.title`), `tab-header.tsx` for Tenancy, Alerts and Profile (large title from `options.headerTitle`), and
  `browse-header.tsx` for the home screen (greeting, Log in for guests). A screen only renders its content.
- Every screen change fades (`constants/transition.ts`, spread into each navigator). Bottom sheets slide up, because they are not navigation.

### Design system

Direction: calm, native and trustworthy. Brand colours come from the RentTrace brand pack (primary `#0B4298`, navy text `#102749`,
background `#F3F7FC`; dark mode `#80B4FF` on `#102039`). Logo, app icon, adaptive icon and splash are in `mobile/assets/images/`.
This replaces the earlier approach of following the reference PDFs.

- **Tokens:** `constants/typography.ts` (large title 32, title 22, headline 17, body 16, callout 15, footnote 13, caption 12),
  `constants/dimension.ts` (radii control 14, card 20, sheet 28, pill; touch 48; button 52), `core/theme/colors.ts` (light and dark).
- **Components:** `Button` (primary, tonal, quiet, danger), `Touchable`, `Card`, `ListGroup` and `ListRow` (inset grouped lists), `Chip`,
  `SegmentedControl`, `Banner`, `EmptyState`, `IconTile`, `StatusPill`, `SectionTitle`, `LabelInput`, `SearchInput`, `BottomSheet`,
  `SkeletonBlock`, `FadingScroll`, `RemoteImage`, `ActivityBar`.
- **Rules for every screen**
  - Every tappable element is `Touchable`; a lint rule bans raw `Pressable`. A press always shows (fade, scale or row highlight), scale
    presses give a light haptic, and an async `onPress` shows a spinner and ignores further taps.
  - Every API call shows loading: a thin bar runs along the top while any request is in flight (after 150 ms, still under reduced
    motion), and each control shows its own state (buttons and links swap to a spinner, rows show one, lists show skeletons first, then
    pull to refresh).
  - A button or chip with an icon pads the icon's side by half the text's side (`paddedForIcon`, for example 10 against 20).
  - A horizontal row that scrolls fades where more is hidden (`FadingScroll`), not a hard cut or an awkward gap.
  - A carousel's frame owns the radius and clipping (`PhotoGallery`), so its corners hold still while images slide.
  - Titles and labels are real text with accessibility roles, touch targets are at least 44 pt, secondary text meets 4.5:1 contrast,
    and motion respects reduced motion.
  - Headers come from the navigator; secondary actions go in sheets; one accent per state; status dots only for real state.

### Phases

| Phase | Scope                                                                                                                                                              | Status      |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| 1     | Foundation, design system, browse, listing, contact request, log in, sign up with role, forgot password, Tenancy, Alerts, Profile                                  | Built       |
| 2     | Tenant core: tenancies list and detail, accept an invitation, housemates, rent and bond change approval, tradespeople, my contact requests                         | Not started |
| 3     | Tenant records: maintenance (list, report, detail, photos, closing), papers (confirm, flag, escalate, upload, versions), condition evidence, corrections, removals | Not started |
| 4     | Landlord core: overview, properties and units (create, edit, rent, occupancy, listing, photos), tenancies (create, edit, invite, lifecycle)                        | Not started |
| 5     | Landlord workflows: maintenance actions, papers, condition notes and evidence review, corrections, removals, contact requests, tradespeople                        | Not started |
| 6     | Account extras and platform: change password, Google sign-in, links from emails, push notifications, release testing                                               | Not started |

## Source locations

- `mobile/app/`, `mobile/navigation/`, `mobile/api/`, `mobile/@types/`, `mobile/components/`, `mobile/constants/`, `mobile/core/theme/`,
  `mobile/hooks/`, `mobile/utils/`, `mobile/assets/images/`.
- `mobile/.env.example`, `mobile/eslint.config.js` (the `Touchable` rule), `mobile/app.json` (icons, splash).

## Not done

- Phases 2 to 6 above. Admin screens are not planned for mobile.
- Google sign-in, sign up from an invitation, email verification and reset links opening in the app (needs the web app hosted and link
  settings on both sides), push notifications, and offline use.
- Running on a phone or simulator. A simulator uses `http://localhost:8000/api`; a phone needs this computer's address and the back end
  started with `python manage.py runserver 0.0.0.0:8000`. A browser build cannot call the API on its own (no CORS headers).
- Admin accounts cannot sign in to the app (they see "Admins use the web app").
