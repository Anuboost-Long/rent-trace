# Mobile action feedback

## Status — 2 December 2026

Built. Typecheck, lint and 70 unit tests pass (the wording rules are tested against the real endpoint addresses). **Not exercised:** the popup on a phone or simulator, its look in dark mode, and each action's wording in use.

## Goal

When something a person asked for works, the app says so in plain words, instead of closing a sheet or going back with no sign that anything happened.

## How it works

- After any change that succeeds (not a read), a centred popup appears with a green check, a title and a full sentence, for example **Profile updated** and "Your profile was updated successfully." It has an **OK** button and closes with the back gesture.
- It is an overlay on the app, not a native modal, and it waits until no sheet is open (sheets register themselves in `components/bottomsheet/open-sheets.ts`). A native modal cannot open over another one on iOS, which made the first version fail to appear and leave the screen unresponsive after a condition report.
- An action with several calls announces once, at the end, and only if every call worked: reporting a repair, reporting a condition (the report and its photos), adding photos, and adding several property files.
- The wording for every action lives in one table, `mobile/api/success-messages.ts`, matched on the request method and address. An action with no entry stays silent: signing in and out, refreshing a login, marking notifications read, and registering the phone for push.
- A call can pass `quiet: true` to skip the popup. Errors are unchanged and still show as banners or alerts where the screen already did.
- Saving the profile is announced by the profile form itself (one popup after the details and the photo are both sent), so its three calls are marked `quiet`.
- Resending an invitation keeps its own alert, which names the email address, so there is no second popup for it.

## Source locations

- `mobile/api/success-messages.ts` (wording), `mobile/api/api-helper.ts` (`announceSuccess`), `mobile/components/common/success-dialog.tsx` (popup, mounted in `mobile/app/_layout.tsx`), `mobile/components/bottomsheet/open-sheets.ts`, `mobile/api/services/tenancy/file-action.ts` (repair and condition flows)
- `mobile/__tests__/success-messages.test.ts`

## Not done

- Actions that already navigate away on success (for example creating a property) show the popup on the next screen, which is not yet checked.
- No popup for a failed action beyond what screens already show.
