# Mobile authentication

## Status — 30 November 2026

In progress: authenticated Me is gaining a Change password entry that opens the existing reset-email route; the revised navigation has not yet been visually checked on a phone-width viewport. Previously built and seen in Chrome against the real back end: log in with a tenant account, log in from a listing and return to it, the empty-form
errors, the unreachable-server error, the sign-up role choice and its field validation, log out, and the guest gates. **Not exercised:**
creating an account and the verify screen with its resend, forgot password with a real send, logging in as a landlord, and the admin
refusal message.

## Goal

People can browse as guests, and log in or create a tenant or landlord account only when they want to do something that needs one.

## How it works

- **Guests.** The app opens on Explore. Tenancy and Records show a "Log in to continue" screen (`LoginGate`) with Log in and Create an account, the bell opens
  Notifications behind the same gate, and Me stays open to everyone for the theme switch and a Log in row. Pressing "Log in or create an account" on a listing opens the modal with a `redirect`, and a
  successful log in goes back to that listing.
- **Log in:** a branded, editorial entry screen with a clear sign-in hierarchy, email and password fields, inline
  errors per field, and a banner for the API result (wrong details, email not verified, too many attempts, cannot reach the server). Log in
  is always available; "Create an account" is one tap away. Admin accounts are signed straight back out with "Admins use the web app".
  Landlords and tenants both sign in.
- **Auth navigation:** sign-in, registration and password reset open as ordinary full-screen routes with a consistent header: a 36-point
  outlined back control, a 12-point gap, and a 17-point title in one press target. Starting account creation replaces the sign-in screen,
  so Back exits the auth flow.
- **Sign up** (modal, three steps): "How will you use RentTrace?" (Tenant or Landlord, tenant selected first), then first name, last name,
  email and password (12 characters or more) with a "Change" link back to the role, then "Verify your email" with Open email app and a resend
  that waits 30 seconds. The role is sent with the account, as on the web.
- **Forgot password:** enter the email, then "Check your email" (the reply never says whether an account exists).
- **Change password:** authenticated people can open the same reset-email route from Me. An authenticated in-app password-change form is not built yet.
- **Session.** Tokens are saved in secure storage (AsyncStorage on web). An expired access token is refreshed once; if that fails the
  person is signed out and the guest screens return. Log out asks first, then clears tokens and the saved profile.
- **After sign-in:** tabs follow the role. Tenants get Tenancy; landlords do not yet.

## Source locations

- `mobile/app/(auth)/` (`login`, `sign-up`, `forgot-password`, `_layout`), `mobile/components/app/login-gate.tsx`, `role-card.tsx`,
  `mobile/components/common/brand-mark.tsx`.
- `mobile/api/services/auth/`, `mobile/api/services/persist/`, `mobile/hooks/useSignInForm.ts`, `useSignUpForm.ts`,
  `useForgotPasswordForm.ts`, `useSession.ts`, `mobile/utils/navigation-helper.ts`.
- Web equivalents: [Authentication](authentication.md), [Account and onboarding](account-and-onboarding.md).

## Acceptance criteria

- The first sign-in screen is header-free, has a clear branded entry point and a distinct, readable sign-in hierarchy without altering authentication requests or navigation.
- Email and password validation, API-result banners, password visibility, keyboard avoidance and return navigation continue to work.
- The layout remains legible and touch-friendly from a 320 px phone viewport upward in light and dark themes.
- Authentication routes show full screen and retain expected back/close navigation where appropriate.

## Not done

- Tapping the https verification, reset and invitation links opening the app directly (universal links; see [Email links and invitations](mobile-email-links.md)). Two-step sign-in is admin-only, so it is not needed on mobile.
- Verify the refreshed log-in screen on a phone-width viewport, including light and dark themes, keyboard avoidance, field errors and the
  footer actions.

## Sign in with Google

Log in and Sign up have a Google button, as on the web. It uses the same Supabase project: the app asks Supabase to start Google sign-in in the system browser, gets a code back on the `renttrace://google-callback` address, trades it for a token, and sends that token to `auth/google`. A new Google account then lands on the Finish setting up screen (`/onboarding`) to confirm its name and choose Tenant or Landlord, as on the web. Admin accounts are signed out again with the same "use the web app" message as the password login.

- Source: `utils/supabase-client.ts`, `api/services/auth/google-action.ts`, `components/app/google-button.tsx`, `app/(auth)/onboarding.tsx`.
- Setup: set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (see `.env.example`) and list the redirect address under Redirect URLs in Supabase. With them empty the button shows "Google sign-in isn't set up on this server yet."
- **Not verified:** the full Google round trip, because no Supabase project is configured here. Seen working in the browser: the fallback note, and the onboarding screen with its failure banner. Not tested on a phone.
- If the app is closed on the onboarding screen, the next launch shows the person as signed in without a role; they are not sent back to onboarding yet.

