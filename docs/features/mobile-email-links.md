# Email links, joining from an invitation, and declining

## Status — 1 December 2026

Built. Seen in Chrome against a throwaway copy of the database: a guest opening an invitation link, logging in and coming back to it, declining it (the sender got the notification), a password reset from a link, the same reset link refused the second time, and an expired verification link. 184 tenancy tests pass, including the new decline tests.

**Not exercised:** the Decline button on the Tenancy tab card; creating an account from the invitation (the role step is skipped); the happy path of verify email; Accept from the new screen; the "Open in the app" button and the new Decline button on the web accept page (both type-checked and linted only, not opened in a browser); anything on a phone. Opening a link from an email in the app needs a build and, for tapping the https link directly, the web domain set up for universal links.

## Goal

A tenant invited by email can join a tenancy from their phone: tap the link, create an account or log in, accept or decline. Verification and password-reset links work in the app too.

## How it works

- **Links.** The app handles the same paths the emails use: `/verify-email?token=`, `/reset-password?token=` and `/invitations/accept?token=`. They open through the app's own address (`renttrace://verify-email?token=…`). Opening the https link in the app directly needs universal links, which need the web app hosted on a domain that serves the Apple and Android association files (not set up; see Not done). Until then the web pages offer an **Open in the app** button on a phone.
- **Verify email.** Confirms the address, then offers Log in. An expired or used link says so and points to the log-in screen, which can send a new one.
- **Reset password.** A new-password form for the token, with the same rules as the web. A used or expired link says so and offers a new one.
- **Invitation.**
  - Signed in as a tenant: shows the place, the unit and who invited them, with Accept and Decline. Accept follows the existing rules (the landlord may still have to approve). Decline ends the invitation and tells whoever sent it.
  - Not signed in: explains that they need an account with the email the invitation was sent to, with Log in and Create an account. The app remembers the invitation, so after signing up, verifying the email and logging in, it opens again and asks Accept or Decline. Create an account skips the role question and signs them up as a tenant.
  - Signed in with a different email, or an invalid or expired link: says so, with no way to accept.
- **Declining from the list.** The invitation card on the Tenancy tab gets a Decline button next to Accept.
- **Back end.** `POST /api/tenant/invitations/<id>/decline/` and `POST /api/tenant/invitations/decline/` (with the token). Only the person the invitation is addressed to, with a verified email, can decline it. It ends the invitation (status DECLINED, which the landlord's list already knows how to show), frees the slot, and sends a notification (`TENANCY_INVITATION_DECLINED`) to whoever sent it.

## Source locations

- Back end: `back-end/tenancies/services/decline_invitation.py`, `tenant_views.py`, `tenant_urls.py`, `models.py` (`invitee_declined_at`), `tests/test_decline_invitation.py`; `notifications/models.py` (new kind)
- Mobile: `mobile/app/(main)/invitations/accept.tsx`, `mobile/app/(auth)/verify-email.tsx`, `mobile/app/(auth)/reset-password.tsx`, `mobile/utils/pending-invitation.ts`, `mobile/hooks/usePendingInvitation.ts`, `mobile/components/app/invitation-card.tsx`
- Web: `admin/components/common/open-in-app.tsx` on the verify-email, reset-password and invitations/accept pages; the Decline button and confirmation on `admin/app/(app)/invitations/accept/accept-invitation.tsx` (`hooks/form/useAcceptInvitation.ts`, `handleDeclineInvitation` in `api/services/tenancies/serve-action.ts`); the tenant's invitations list on the web has Decline too (`admin/components/tenancies/invitation-actions.tsx`)

## Not done

- Universal links and Android app links: the web app must be hosted and serve `/.well-known/apple-app-site-association` and `/.well-known/assetlinks.json`, and the app needs `associatedDomains` and intent filters for that host.
- Not run on a phone.
- A guest cannot preview an invitation before signing in (the preview needs a tenant account), so the app cannot prefill the sign-up email.
