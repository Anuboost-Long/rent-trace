# Mobile authentication

## Status — 30 November 2026

Built. Seen in Chrome against the real back end: log in with a tenant account, log in from a listing and return to it, the empty-form
errors, the unreachable-server error, the sign-up role choice and its field validation, log out, and the guest gates. **Not exercised:**
creating an account and the verify screen with its resend, forgot password with a real send, logging in as a landlord, and the admin
refusal message.

## Goal

People can browse as guests, and log in or create a tenant or landlord account only when they want to do something that needs one.

## How it works

- **Guests.** The app opens on Browse. Tenancy, Alerts and Profile show a "Log in to continue" screen (`LoginGate`) with Log in and Create an
  account, and Profile keeps the theme switch. Pressing "Log in or create an account" on a listing opens the modal with a `redirect`, and a
  successful log in goes back to that listing.
- **Log in** (modal): email and password, inline errors per field, and a banner for the API result (wrong details, email not verified,
  too many attempts, cannot reach the server). Log in is always available; "Create an account" is one tap away. Admin accounts are signed
  straight back out with "Admins use the web app". Landlords and tenants both sign in.
- **Sign up** (modal, three steps): "How will you use RentTrace?" (Tenant or Landlord, tenant selected first), then first name, last name,
  email and password (12 characters or more) with a "Change" link back to the role, then "Verify your email" with Open email app and a resend
  that waits 30 seconds. The role is sent with the account, as on the web.
- **Forgot password:** enter the email, then "Check your email" (the reply never says whether an account exists).
- **Session.** Tokens are saved in secure storage (AsyncStorage on web). An expired access token is refreshed once; if that fails the
  person is signed out and the guest screens return. Log out asks first, then clears tokens and the saved profile.
- **After sign-in:** tabs follow the role. Tenants get Tenancy; landlords do not yet.

## Source locations

- `mobile/app/(auth)/` (`login`, `sign-up`, `forgot-password`, `_layout`), `mobile/components/app/login-gate.tsx`, `role-card.tsx`.
- `mobile/api/services/auth/`, `mobile/api/services/persist/`, `mobile/hooks/useSignInForm.ts`, `useSignUpForm.ts`,
  `useForgotPasswordForm.ts`, `useSession.ts`, `mobile/utils/navigation-helper.ts`.
- Web equivalents: [Authentication](authentication.md), [Account and onboarding](account-and-onboarding.md).

## Not done

- Google sign-in, sign up from an invitation link, the verification and reset links opening in the app, two-step sign-in, change password.
