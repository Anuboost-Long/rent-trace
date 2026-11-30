# Mobile alerts and profile

## Status — 30 November 2026

Built. Seen in Chrome against the real back end: the alerts list and unread count (earlier design), the profile with its form, the theme
switch, the log out button and the guest version. **Not exercised:** marking one or all alerts read, saving the profile, and the dark and
light switch taking effect.

## Goal

A signed-in person reads updates and keeps their details and theme.

## How it works

- **Alerts** (`/alerts`): grouped Today, This week and Earlier. Unread rows are bold with a dot. Tapping a row marks it read (the row shows
  a spinner meanwhile). "Mark all read" appears on the first group. The tab shows the unread count. Guests see the log in gate.
  States: skeletons, an error banner with Try again, "No alerts yet", pull to refresh. Opening an alert does not navigate yet.
- **Profile** (`/profile`): name, email and role at the top; first name, last name and phone with Save changes (disabled until something
  changed, then "Saved"); Appearance (System, Light, Dark, saved on the device); Log out (confirm first). Guests see the gate and the theme
  switch.

## Source locations

- `mobile/app/(tabs)/alerts.tsx`, `mobile/app/(tabs)/profile.tsx`, `mobile/components/common/` (`list-row`, `segmented-control`).
- `mobile/api/services/notification/`, `mobile/hooks/useProfileForm.ts`, `mobile/@types/notification/`.
- Web equivalents: [Notifications](notifications.md), [Account and onboarding](account-and-onboarding.md).

## Not done

- Opening the thing an alert is about (needs the destination screens), filtering unread, push notifications, change password, profile picture.
