# Mobile records

## Status — 2 December 2026 (records follow a chosen tenancy)

**Built; not seen on a screen yet.** Records works on one tenancy at a time, named at the top of the screen, for tenants and landlords. Typecheck, lint and the 66 mobile tests pass. **Not exercised:** the scope switcher, the landlord Papers and Reports segments, publishing and uploading from this tab, and the ended-tenancy note, on a device or in a browser.

### What changes

- **A scope bar** at the top of Records says which tenancy everything below belongs to: the property and unit, its status and dates. With more than one tenancy it opens a list to switch (tenants: their tenancies; landlords: every tenancy on their units). Tenants start on the tenancy chosen in the Tenancy tab; landlords start on the first active one.
- **Repairs follow the scope.** Only repairs on that unit are listed and counted, instead of every tenancy mixed together.
- **Papers for both roles.** Tenants keep Upload a paper, confirm and flag. Landlords get a Papers segment with Publish a paper, New version and Ask an admin, the same list that is on the landlord tenancy screen. The button names the tenancy it applies to ("for Unit 2, Bondi"). On an ended or cancelled tenancy the button is replaced by a line saying why.
- **Condition (tenant)** shows three counts (notes from the landlord, reports sent, reports needing a reply), the landlord's notes as cards with the full text and check date, and **Reported by you**: each report card leads with up to three photos (plus a "+N" tile), its status pill, date, a preview of the text and any rejection or admin reason; tapping opens the existing report sheet. **Report a condition** sits in the section header for a current tenancy. A landlord's own note has no photos or room because the API does not store them yet.
- **Landlord Reports** are loaded for the chosen unit. Before, the screen asked for reports with no unit, the server refused, and the tab always looked empty.
- **Empty states say what to do:** no tenancy yet (tenant: wait for an invitation; landlord: create a tenancy), no repairs, no papers with the add button next to it.

## Status — 30 November 2026

Read-only first version built. Seen in Chrome against the real back end as the test tenant: the Maintenance list (one repair with its
status), the Papers list (eight papers with confirmation pills) and the segmented control. **Not exercised:** the Condition segment,
a landlord's view, the error banner, pull to refresh.

## Goal

Tenants see the repairs, papers and condition notes for their home in one place. Landlords see the repairs on their properties. Reporting a
repair, confirming or flagging a paper and the rest of phases 3 and 5 build on this tab.

## How it works

- **Records** is the third tab (Explore, Tenancy, Records, Me). Header "Records" with the notification bell. A guest sees the log in gate.
- **Tenants** get a segmented control: **Maintenance**, **Papers**, **Condition**.
  - Maintenance: filter chips (All, Reported, Acknowledged, In progress, Closed), **Report an issue**, and every repair reported on their tenancies (`GET maintenance/`), title, unit and property, reported date and a status pill
    (Reported, Acknowledged, In progress, Closed).
  - Papers: documents for the selected tenancy (`GET tenant/tenancies/<id>/documents/`), the current version's title, version number, date,
    who it is from, and a pill for the confirmation (Needs your answer, Confirmed, Flagged, Expired, With an admin, Replaced). The Papers list is the same one the tenancy detail uses: tap a paper for its versions and files, upload a paper, add a version, confirm, flag or ask an admin to decide.
  - Condition: the condition notes the landlord shared, from the tenancy detail already loaded for Tenancy.
- **Landlords** see Maintenance and Reports (tenant condition reports to review); papers and condition notes are on the landlord tenancy and property screens.
- States: skeleton on first load, error banner with Try again, an empty state per segment, pull to refresh. Data reloads when the tab opens.

## Source locations

- `mobile/app/(tabs)/records.tsx`, `mobile/components/records/records-scope.tsx` (scope bar and switcher), `mobile/components/records/condition-section.tsx`
- `mobile/api/services/records/{action,jotai}.ts`, `mobile/@types/records/type.ts`, endpoints in `mobile/api/api-config.ts`
- `mobile/components/common/` (`segmented-control`, `status-pill`, `list-group`, `list-row`)

## Not done

- Adding a condition note from Records: it still lives on the unit screen, because it belongs to a unit rather than a tenancy.
- Showing a count badge on the Records tab when something needs the person's answer.
