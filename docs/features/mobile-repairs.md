# Mobile repairs

## Status — 1 December 2026

**Report an issue names the home (2 December 2026).** The sheet shows a "Reporting for" row with the property and unit, or chips to choose when the tenant has more than one current tenancy, and sends the chosen one. Not yet seen on a device.

Built for tenants and seen in Chrome against the real back end: the repair detail with its photo preview, receipts as file rows and the history. **Not exercised:** proposing, withdrawing, approving or rejecting a closure, adding or removing a photo, adding a receipt, and reporting a new repair (each changes real data or emails the landlord).

## Goal

A tenant reports a problem with their home, follows it until it is fixed, and agrees when it can be closed, as on the web Maintenance pages.

## How it works

- **Report an issue** (a sheet): title, description, urgency (Low, Medium, High, Urgent), an optional kind of problem from the API's categories, and optional photos. Opened from the tenancy's Overview tab (active tenancies only) and from the Records tab. Photos upload after the repair is created.
- **Records, Maintenance**: every repair with its status pill, filter chips (All, Reported, Acknowledged, In progress, Closed) and a count. Tapping a repair opens its detail.
- **Repair detail** (`/issue/[id]`, pushed): status and urgency pills, title, where, who reported it and when; a "Closing was proposed" card when one is open; the tradesperson booked (name, contact, visit date; tap to call); details (kind of problem, outcome, what was reported); photos with a full-screen viewer; receipts; and the history of every status change and visit.
- **Closing:** the actions the API allows for the tenant show as buttons. Propose closing (outcome Fixed or Not fixed, no action will be taken, and a reason), Withdraw proposal, Approve closing and Reject closing. Each asks to confirm in the app's own dialog.
- **Photos:** add from the photo library while the repair is open, and remove the ones you added.
- **Receipts:** papers attached to this repair. A tenant adds one with Add a receipt (file, title, optional date); the files open like any paper file.
- Opening a repair from a notification works, and the screen loads itself.

## Source locations

- `mobile/app/(main)/issue/[id].tsx`, `mobile/app/(tabs)/records.tsx`
- `mobile/components/app/report-issue-sheet.tsx`, `paper-list.tsx`, `paper-form-sheet.tsx`, `photo-viewer.tsx`
- `mobile/api/services/records/` (`action`, `issue-action`, `issue-jotai`), `mobile/api/services/tenancy/file-action.ts`
- `mobile/constants/resources/tenancy-detail-resource.ts`

## Not done

- The admin view of repairs is not planned for mobile.
- Photo captions when adding a photo, and pagination of long repair lists.
