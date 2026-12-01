# Mobile testing

## Status — 1 December 2026

Automated unit tests exist for the mobile app's logic (22 tests, all passing). Two write-action walkthroughs were run in Chrome against throwaway copies of the database, covering nearly every action the tenant and landlord screens offer, including uploads. **Not tested:** anything that needs a real phone or simulator, and the remaining items under Not done.

## Goal

Know that the mobile app's actions work against the real back end, and keep the logic that is easy to get wrong covered by tests that run in seconds.

## How it works

### Automated tests

- `npm test` in `mobile/` runs Jest (`jest-expo`). Tests live in `mobile/__tests__/`.
- Covered: the error wording (`ErrorMessage` shows what the server said; `AuthErrorMessage` keeps the sign-in wording), field errors, money and rent formatting, rent and bond change rows, the id generator, notification destinations for tenants and landlords, the paginated list loader (replace on page 1, add on later pages, keep data when a page fails, skip empty search values) and the upload form builder.
- Not covered: screens and components (no component test library is installed).

### Walkthrough against a throwaway database

The walkthrough never touches the working database or the mailbox:

1. Clone the database: `pg_dump` from the Docker Postgres into a new database (`renttrace_walk`), and copy `back-end/media`.
2. Start the back end with `DB_NAME=renttrace_walk`, `EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend`, `REDIS_URL=redis://localhost:6379/5`, `MEDIA_ROOT=<copy>` and `LOG_DIR=` so emails print to the log.
3. Run the mobile app from a scratch copy with its own `.env.local` that points at a CORS proxy in front of that back end (the real `mobile/.env.local` is never changed).
4. Drive it in Chrome, then drop the database.

### What was exercised (1 December 2026)

Landlord: create a property (empty form showed every required message, then created), add a unit, create a tenancy (rent filled from the unit), invite a tenant (empty email rejected, invitation listed and the email printed to the log), revoke it (confirmation first), start a tenancy with no tenant (the server's message shows), cancel a tenancy, acknowledge a repair, book a tradesperson with a visit date, ask for more information on a condition report (empty question rejected), and propose a higher rent.

Tenant: see the rent proposal with each tenant's answer, approve it (shows "You approved this change"), reply to the landlord's question on a report, and report a condition.

### Second walkthrough: uploads and decisions (1 December 2026)

The browser's file picker cannot be driven, so a small script handed the page a generated PNG or PDF whenever the app opened its picker. The app's own code still ran end to end: pick, build the multipart form, upload, refresh.

- **Tenant:** added a profile photo (it showed in the avatar with a Remove link); uploaded a paper with a PDF (empty form rejected first), then added version 2 to it; reported a repair with priority, kind of problem and a photo (empty form rejected first); added a receipt to that repair; removed the repair's photo after a confirmation; sent a contact request to a public listing (empty message rejected first) and saw it as Waiting with a Cancel button.
- **Landlord:** created a property and a unit, switched the unit's occupancy and back, published the listing; uploaded a property photo (made the cover automatically) and a document; accepted the tenant's contact request (the tenant's email then showed) and revoked it; published a notice paper with a PDF and a date; created, edited and removed a tradesperson (the phone change persisted); edited the property's name; rejected a condition report with a reason.

### Third walkthrough: the remaining actions (1 December 2026)

Landlord: asked for a correction (empty form rejected first) and for a removal; saw "Waiting for an admin" replace the buttons; withdrew a request; added, edited and removed a unit condition note; edited a unit; resent, approved and revoked a housemate invitation; checked that a wrong current password shows "Current password is incorrect." under the field. Tenant: declined a rent change (it shows as Declined in the rent history), withdrew a correction request, invited a housemate (a bad email was rejected first).

### Bugs this found and fixed

- Every 400, 401 or 403 from the API showed sign-in wording ("That email and password don't match"), for example when starting a tenancy without a tenant. Errors now show the server's message; the sign-in screens keep their own wording.
- The landlord's repair screen asked for receipts through the tenant endpoint, so none showed. It now uses the landlord's papers, filtered to the repair.
- The property's photo grid sized its tiles from the whole window, so on a wide screen one photo filled the page. It now sizes from the content width (at most 560 points).
- The receipt form's button said "Upload paper" and the landlord's publish form said "Upload a paper". They now say "Add receipt", "Publish paper" and "Publish a paper".
- Withdraw buttons inside list rows could not be clicked on web, because a row without a tap action was still drawn as a disabled button. A row without a tap action is now a plain view. This also fixes the tenant's Withdraw on a request.
- Saving a condition note moved its "Date checked" back a day in timezones more than nine hours ahead of UTC. The date is now sent as noon UTC.
- A housemate invitation showed "Waiting on LANDLORD, INVITEE". It now reads "Waiting for your landlord and for them to accept".
- Resend gave no sign that it worked. It now says "Invitation sent again".
- The receipts section was labelled "Papers" and "Publish a paper" for landlords.

## Source locations

- `mobile/__tests__/`, `mobile/package.json` (`test` script and `jest` settings)
- `mobile/utils/error-message-helper.ts`

## Not done

- Still not exercised: replying to a landlord's question with a new photo, and anything that needs a real phone.
- Anything on a real device: the liquid-glass tab bar, haptics, native pickers and the share sheet, safe areas, the white edge during navigation, deep links.
- Component tests and an end-to-end tool for the app.
