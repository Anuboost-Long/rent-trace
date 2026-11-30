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

- Google sign-in, sign up from an invitation link, the verification and reset links opening in the app, two-step sign-in, change password.
- Verify the refreshed log-in screen on a phone-width viewport, including light and dark themes, keyboard avoidance, field errors and the
  footer actions.
