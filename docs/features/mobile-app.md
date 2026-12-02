# Mobile app

## Status — 2 December 2026 (development build)

The app runs as a development build, not in Expo Go: `expo-dev-client` is installed and `npm run ios` / `npm run android` run `expo run:ios` / `expo run:android`. **Not verified:** a build on a phone; the first native build has not been run since the change. See `mobile/README.md`.

- `expo-dev-client` and `expo-dev-launcher` are pinned to 58.0.19 (`overrides` in `mobile/package.json`): 58.0.20 and later call an iOS 27.1 SDK API that Xcode 27.0 does not have.
- iOS builds need `"EXPO_USE_PRECOMPILED_MODULES": "false"` in `mobile/ios/Podfile.properties.json`; otherwise the precompiled `ExpoFileSystem` does not match the source-built `ExpoModulesCore` and the app aborts at launch. `ios/` is gitignored, so this is set per machine and is lost by `expo prebuild --clean`.
- A phone needs the Mac's network address in `EXPO_PUBLIC_API_BASE_URL` and in the back end's `DJANGO_ALLOWED_HOSTS`; plain `python manage.py runserver` now listens on `0.0.0.0:8000` so the phone can reach it.
- Every date is chosen from the calendar (`mobile/components/input/date-field.tsx`), never typed, matching the web app's date picker. Converted on 2 December 2026: the date on a paper, the date a tenant saw a condition, the date a landlord checked a condition, and the date a tradesperson is coming (not before today). A condition cannot be dated in the future. The tenancy start and end dates already used it. **Not seen on a device.**
- A server error page is no longer shown as the error text (`mobile/utils/error-message-helper.ts`).

## Status — 30 November 2026

Phase 1 is in progress: Google Sans is the shared app typeface and is loaded before navigation renders; the light and dark theme surfaces, Explore discovery surface and Settings essentials (appearance, notification preference and logout) are being refined. TypeScript and Expo lint pass. The font loading path has not yet been run on a device. This includes foundation, design system, public browsing, listing detail, contact request, log in, sign up (Tenant or
Landlord), forgot password, and the Tenancy, Records and Me tabs, notifications from a header bell. Typecheck and lint pass and an iOS bundle exports. Seen in
Chrome (Expo web build, through a local CORS proxy, against the real back end): Explore with real listings and photos, listing
detail, log in and return to the listing, the guest gates, sign-up role choice and its validation, log out. **Not exercised:** the
filters sheet, sending a contact request, creating an account and verifying email, forgot password with a real send, marking notifications
read, saving the profile, the fade transitions and haptics, the light theme, and any phone or simulator beyond the log in screen.
Phases 2 to 6 below are not started. The screen-by-screen state is in [Mobile screens](mobile-screens.md).

## Goal

Tenants and landlords use RentTrace on iOS and Android with the same records and actions as the web app, without the admin side.
Browsing rentals needs no account. The checklist of what the web app does is
[Mobile tenant and landlord inventory](mobile-tenant-landlord-inventory.md); this document says how the app is built and what is done.

## How it works

### Structure

`mobile/` follows the Infinity mobile app. The `@/` alias points at the project root.

- `app/`: Expo Router routes. `(tabs)` (Explore, Tenancy, Records, Me), `(main)` (pushed screens: `listing/[id]`, `notifications`),
  `(auth)` (log in, sign up, forgot password, shown as a modal). `index` redirects to Explore.
- `navigation/root-navigation.tsx`: the root stack. Loads saved settings, tokens and the bundled Google Sans font faces, then hides the splash screen.
- `api/`: `api-config.ts` (endpoints), `api-helper.ts` (`ApiService`), `store.ts` (the Jotai store), `services/<area>/{action,jotai}.ts`.
  Areas: `persist`, `auth`, `listing`, `contact`, `tenancy`, `notification`, `activity`.
- `@types/<area>/type.ts`: API shapes. `components/`: `button`, `common`, `header`, `input`, `bottomsheet`, `skeleton`, `app` (feature
  pieces). `constants/`, `core/theme/`, `hooks/`, `utils/`.

### Global setup

- **State:** one Jotai store, an atom per area next to its actions. Screens read atoms with `useAtomValue`; actions write them.
- **Storage:** `StorageUtil` over AsyncStorage for settings (theme, notification preference, profile). Tokens go in `expo-secure-store` (AsyncStorage on web, where
  there is no secure store).
- **API calls:** `ApiService` wraps axios. It adds `X-API-Key` and the bearer token, refreshes an expired access token once, and returns
  `{ data, meta }` or an `Exception` (`isException` tells them apart). Screens call `handleXxx` functions, never axios.
- **Config:** `EXPO_PUBLIC_API_BASE_URL` and `EXPO_PUBLIC_API_KEY` in `mobile/.env.local` (git-ignored; see `.env.example`). The key is the
  back end's `API_CLIENT_KEYS` entry for `mobile`.

### Navigation

- Explore is the base and works for guests. **Guests** see Explore and Me, and Tenancy and Records show a "Log in to continue" screen
  (`LoginGate`) while the tab bar stays. **Tenants** get all four tabs. Tenancy is a list of tenancies that opens a detail screen. **Landlords** get Explore, Properties, Records (repairs and tenant reports) and Me; see [Mobile landlord](mobile-landlord.md).
- **Notifications are not a tab.** A bell with an unread badge sits at the right of every tab header (`NotificationBell`) and opens the
  Notifications screen (a guest is asked to log in first and brought back).
- **The tab bar floats**: a rounded pill above the content (`components/tab/tab-bar.tsx`). Dark mode uses an opaque graphite surface,
  while light mode can use liquid glass (`expo-glass-effect`) or a soft blur (`expo-blur`). The selected tab sits in a tinted capsule with
  its label. Tab screens leave room beneath it (`Container underTabBar`, and the Explore list).
- Log in and sign up open as a modal over the app and return the person to where they were (a `redirect` parameter, for example the
  listing). `NavigationHelper.authNavigate` sends a guest to log in and back.
- **Headers are rendered by the navigators**, not drawn inside screens: `components/header/header.tsx` for stacks (back or close, title from
  `options.title`; with `headerTransparent` it floats a round back button over a photo, as on the listing), `tab-header.tsx` for Tenancy,
  Records and Me (large title from `options.headerTitle`, bell on the right), and `explore-header.tsx` for the home screen (the RentTrace
  logo, a Log in button for guests, the bell, then the large title). A screen only renders its content.
- **No screen transitions (2 December 2026):** tabs and pushed screens change instantly (`mobile/constants/transition.ts` sets `animation: 'none'`). The slide and fade transitions were removed because navigation sometimes showed a blank screen. Swipe-back still works. Sheets and dialogs keep their own fade.

### Design system

Direction: premium, modern and native. Light mode is bright and airy with a blue brand cast, soft layered surfaces and gentle shadows; dark
mode uses rich charcoal layers with a clear blue accent. Screens lean on real imagery, avatars, icon tiles, cards, progress and stat blocks,
glass or blur where it adds depth, and smooth motion, rather than plain lists. See the UI direction in `CLAUDE.md`. Logo, app icon, adaptive
icon and splash are in `mobile/assets/images/`.
This replaces the earlier approach of following the reference PDFs.

- **Typography:** Google Sans regular, medium, semibold and bold are loaded before the app renders and used by the shared type tokens in
  `constants/font.ts` and `constants/typography.ts` (large title 32, title 22, headline 17, body 16, callout 15, footnote 13, caption 12).
  Layout tokens remain in
  `constants/dimension.ts` (radii control 14, card 20, sheet 28, pill; touch 48; button 52), `core/theme/colors.ts` (light and dark).
- **Components:** `Button` (primary, tonal, quiet, danger), `Touchable`, `Card`, `ListGroup` and `ListRow` (inset grouped lists), `Chip`,
  `SegmentedControl`, `TabSwitcher`, `Banner`, `EmptyState`, `IconTile`, `StatusPill`, `SectionTitle`, `LabelInput`, `SearchInput`, `BottomSheet`,
  `SkeletonBlock`, `FadingScroll`, `RemoteImage`, `ActivityBar`.
- **Tab headers:** Tenancy, Properties, Records and Me share a compact icon-led header: a screen glyph, small section label, title and notification utility. Explore owns its separate expanding and collapsing search header.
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
  - Confirmations (Log out, answering a rent change) use the app's own dialog, `Confirm.show({ title, message, confirmLabel, tone, onConfirm })` from
    `components/common/confirm.tsx`, never the native iOS or Android alert. `Alert.show` is the matching OK-only message.
  - Headers come from the navigator; secondary actions go in sheets; colour carries meaning (status pills, tinted icon tiles, accents).
  - A screen that opens on a photo uses a full-bleed hero with a transparent header and a content sheet that overlaps it; its one action sits in a bar
    pinned to the bottom.

### Phases

| Phase | Scope                                                                                                                                                              | Status       |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------ |
| 1     | Foundation, design system, explore, listing, contact request, log in, sign up with role, forgot password, Tenancy, Notifications, Account, Settings                | Built        |
| 2     | Tenant core: tenancies list and detail, accept an invitation, housemates, rent and bond change approval, tradespeople, my contact requests                         | Mostly built |
| 3     | Tenant records: maintenance (list, report, detail, photos, closing), papers (confirm, flag, escalate, upload, versions), condition evidence, corrections, removals | Mostly built |
| 4     | Landlord core: overview, properties and units (create, edit, rent, occupancy, listing, photos), tenancies (create, edit, invite, lifecycle)                        | Mostly built |
| 5     | Landlord workflows: maintenance actions, papers, condition notes and evidence review, corrections, removals, contact requests, tradespeople                        | Mostly built |
| 6     | Account extras and platform: change password, Google sign-in, links from emails, push notifications, release testing                                               | Not started  |

## Source locations

- `mobile/app/`, `mobile/navigation/`, `mobile/api/`, `mobile/@types/`, `mobile/components/`, `mobile/constants/`, `mobile/core/theme/`,
  `mobile/hooks/`, `mobile/utils/`, `mobile/assets/images/`.
- `mobile/.env.example`, `mobile/eslint.config.js` (the `Touchable` rule), `mobile/app.json` (icons, splash).

## Not done

- Admin screens are not planned for mobile; an admin account that signs in sees "Admins use the web app".
- Tapping an email link (verify email, reset password, tenancy invitation) opening the app directly. The app handles the links and the web pages offer "Open in the app" on a phone; tapping the https link itself needs universal links (see [Email links and invitations](mobile-email-links.md)). (Two-step sign-in is admin-only, and admins use the web app, so mobile does not need it.)
- Push notifications: code written, not tested on a device (see [Push notifications and EAS](push-notifications.md)). Android needs Firebase.
- Offline use.
- Running on a phone or simulator: nothing has been run in the iPhone simulator or on a device. A simulator uses `http://localhost:8000/api`; a phone needs this computer's address and the back end started with `python manage.py runserver 0.0.0.0:8000`. A browser build cannot call the API on its own (no CORS headers).
- Screens still on plain list rows, not yet redesigned: Notifications, both contact-request screens, Explore, the Tenancy tab, the auth screens, Settings, Tradespeople and Edit profile.

## Modals and sheets

Not everything is a bottom sheet. Pick by the job:

- `components/modal/modal-card.tsx`: a centred card over a dimmed backdrop, for a short task (date picker, one-field reason, invite by email). Same props as `BottomSheet`.
- `components/modal/selection-modal.tsx`: a full-screen searchable list to choose one item from, for long lists.
- `components/bottomsheet/bottom-sheet.tsx`: long forms and action lists that benefit from scrolling and a drag handle.
- `components/common/confirm.tsx`: yes/no confirmations.

Ported from the modal patterns in the Infinity app. Checked in the browser (date picker); the selection modal is built but no screen uses it yet; device behaviour unverified.

## Records and repair screens

- Records, Maintenance: a three-tile summary (open, in progress, closed), then repair cards under "Needs action" and "Closed". Each card has an icon tile that turns red for high or urgent repairs and green when closed, the status, and the kind of problem. Status filter chips show only with more than five repairs. `components/records/repair-card.tsx`, `records-summary.tsx`.
- Repair detail: a header card with a four-step progress strip (reported, seen, in progress, closed) and a timeline for the history, newest first. `components/records/repair-progress.tsx`, `history-timeline.tsx`.
- "Report an issue" on Records is hidden without `maintenance.report`.

Checked in the browser as a tenant at phone width. Not checked: landlord view, closed and urgent repairs, device.
