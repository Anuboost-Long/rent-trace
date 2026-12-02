# Mobile notifications and Me

## Status — 2 December 2026 (easier-to-scan notifications)

Notifications is redesigned so a list can be read at a glance: each row has an icon for its topic (repairs, papers, contact requests, conditions, tenancy) tinted by what happened (green for approved or closed, red for rejected or cancelled, amber for something asking for action), a bold title, a two-line preview of the message, and a short time at the right (the time today, the weekday this week, the date after that). Unread rows have a tinted background and a dot, and an **All / Unread** filter sits above the groups. Typecheck, lint and the mobile tests pass. **Not exercised:** the screen itself on a device, the Unread filter, and the tint for each kind.

## Status — 30 November 2026

Built 30 Nov 2026. Seen in Chrome against the real back end: Notifications opened from the header bell with its list, the Me tab
(identity, Your details, theme switch, Notifications switch, version, Log out). **Not exercised:** marking one or all
notifications read, saving the account details, and the theme switch taking effect.

## Goal

A signed-in person reads updates, keeps their details, and chooses how the app looks.

## How it works

- **The bell.** Every tab screen has a bell at the right of its header, with an unread badge (99+ when large). It opens Notifications; a guest
  is asked to log in first and brought back. The badge replaces the old Alerts tab.
- **Notifications** (`/notifications`, pushed over the tabs, header "Notifications"): grouped Today, This week and Earlier. Unread rows are
  bold with a dot. Tapping a row marks it read (the row shows a spinner meanwhile). "Mark all read" appears on the first group. States:
  skeletons, an error banner with Try again, "No notifications yet", pull to refresh. Opening a tenant notification marks it read and goes to what it is about (the tenancy, the repair, contact requests or the Tenancy tab), using the web app's destinations. Landlords go to the landlord tenancy, repair or contact requests. Every notice a tenant or landlord can receive in the dispute and resolve flow has a destination (more information asked and answered, corrections and removals decided, papers added, confirmed, sent to an admin and decided); notices sent only to admins have none, because admins use the web app. Covered by `__tests__/notification-route.test.ts`. A guest
  who lands here sees the log in gate.
- **Me** (tab, replaces Account and Settings): the person's picture (initials when there is none), name, email and role, then one group of three
  rows and Log out.
  - **Your details** (signed in only) opens `/edit-profile`: the profile picture with Add photo or Change photo and Remove, first name, last name
    and phone, the sign-in email shown read-only, and Save changes pinned at the bottom (disabled until something changed, then "Saved").
    The picture is chosen with the system photo picker (square crop, JPEG or PNG up to 10 MB) and uploaded to `auth/profile/picture/`;
    it is shown with the person's token because only signed-in people may open pictures.
  - **Change password** (signed in) opens `/change-password`, like the web Security section: current password, new password (both with show and hide), an authenticator code field when the account has two-step verification, a "Sign me out of my other devices" switch and a pinned Change password button. The back end's errors show on the field they belong to (for example "Current password is incorrect."); success shows "Your password is changed." and clears the fields. A Google account sees "You sign in with Google" instead, since it has no RentTrace password.
  - **Settings** opens `/settings`: Appearance (System, Light, Dark, saved on the device) and a Notifications switch with the unread count.
  - **About** opens `/about`: logo, version and a short description, with rows for **Terms and conditions** and **Privacy policy** (`/legal`).
  - **Log out** is a red button at the bottom with "Signed in as <email>" under it; it asks to confirm first in the app's own dialog (an icon badge, the question, a red Log out button and Cancel), not the system alert.
  - A guest sees "You are browsing as a guest" with a Log in or create an account button, then Settings and About.
- The profile is refreshed from `auth/me/` together with the tenancy and notification data, so a picture or name changed elsewhere shows here.

## Source locations

- `mobile/app/(main)/notifications.tsx`, `mobile/components/common/notification-row.tsx`, `mobile/app/(tabs)/me.tsx`, `mobile/app/(main)/{edit-profile,change-password,settings,about,legal}.tsx`, `mobile/hooks/useChangePasswordForm.ts`, `mobile/components/common/avatar.tsx`, `mobile/constants/resources/legal-resource.ts`, `mobile/components/header/notification-bell.tsx`,
  `mobile/components/common/` (`list-row`, `segmented-control`).
- `mobile/api/services/notification/`, `mobile/hooks/useProfileForm.ts`, `mobile/@types/notification/`.
- Web equivalents: [Notifications](notifications.md), [Account and onboarding](account-and-onboarding.md).

## Account details

The Edit profile screen ends with an Account details group, as on the web account page: role, sign-in method, email verified, member since and last sign-in. Not yet seen running against the back end.

## Not done

- Filtering to unread only in the notifications list.
- Push notifications: code written, not tested on a device (see [Push notifications and EAS](push-notifications.md)).
- A successful Google sign-in round trip has not been run on a device.
- The Terms and Privacy text is a plain-language draft written for the demo and has not had legal review.
- Change email and the Google account picture. The change password screen was seen with a wrong current password only; a successful change was not run because it emails the account owner.
