# Push notifications and EAS builds

## Status — 1 December 2026

Code written; **not tested on a phone**, and no iOS build has been made yet.

- Back end: device registry and Expo sender built; 22 notification tests pass (registering, moving a phone between accounts, signing out, the push payload, dead tokens, an Expo outage, nothing sent before commit). Ruff, `check`, migrations and the OpenAPI validation are clean.
- Mobile: registration, foreground refresh and tap handling written (the hook has a no-op web version, because `useLastNotificationResponse` throws in a browser, which a test run caught); typecheck, lint and the 44 existing tests pass. The token step returns nothing in a simulator, Expo Go and the web, so none of it ran there either.
- EAS: the project `@infinityinsuranceplc/rent-trace` (id `65eb9b1b-cd70-4494-95b0-3aad56e2179f`) is created and linked in `mobile/app.json`; `eas config` accepts the `preview` profile. Not done yet: the App Store Connect record, the Apple login that creates certificates and the push key, build variables, the first build and `eas submit` (see `mobile/README.md`).

## Goal

A landlord or tenant gets a push on their phone when something in the in-app inbox is created for them (a contact request, a repair update, a rent change), taps it, and lands on the screen it is about. A tester can install the app from TestFlight without Xcode.

## How it works

- **Registering.** After sign-in the app asks for notification permission, gets an Expo push token and sends it to `POST /api/notifications/devices/` with its platform. The same token is only ever held by one account: signing in on the same phone as someone else moves it. Signing out calls `DELETE /api/notifications/devices/` so the phone stops getting that person's pushes.
- **Sending.** `notify()` already writes one inbox row per person. After the action commits, each recipient's registered phones get a push with the same title and body, and a payload of the notification id, kind and subject id. A failed or slow push never rolls back the action. A token Expo reports as no longer valid is removed.
- **Tapping.** The app opens the same screen the inbox row would, marks the notification read, and refreshes the unread count. A push that arrives while the app is open shows as a banner and bumps the bell.
- **Not sent:** to people with no registered phone, and nothing contains contact details or links (same rule as the inbox).

### EAS and TestFlight (temporary)

- Builds use the Infinity Expo account (`infinityinsuranceplc`) until RentTrace has its own. The app is `com.renttrace.mobile`, which must also exist in App Store Connect under the Apple team used.
- `eas.json` has `development` (dev client, internal), `preview` (TestFlight, store distribution) and `production`. Version numbers come from EAS (`appVersionSource: remote`).
- Steps only a person can do are in `mobile/README.md` under "Builds": `eas init` (creates the project and writes its id into `app.json`), the Apple login that creates the push key and distribution certificate, creating the app record in App Store Connect, and `eas submit`.

## Source locations

- Back end: `back-end/notifications/models.py` (`PushDevice`), `services/register_device.py`, `services/unregister_device.py`, `services/shared/push.py`, `integrations/expo_push.py`, `views.py`, `urls.py`, `tests/`
- Mobile: `mobile/hooks/usePushNotifications.ts` (mounted in `navigation/root-navigation.tsx`), `mobile/utils/push-token.ts`, `mobile/api/services/notification/device-action.ts` (sign-out calls it from `api/services/auth/action.ts`), `mobile/app.json`, `mobile/eas.json`

## Not done

- Pushes are sent inside the request after commit; at volume they should move to a worker with retries.
- No per-kind opt-out; the Settings switch only mirrors the system permission.
- Android needs a Firebase project and `google-services.json`; only iOS is set up first.
- Not tested on a device.
