# Mobile records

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
- **Landlords** see only the repairs list, since papers and condition notes need the property screens that come in phase 4 and 5.
- States: skeleton on first load, error banner with Try again, an empty state per segment, pull to refresh. Data reloads when the tab opens.

## Source locations

- `mobile/app/(tabs)/records.tsx`
- `mobile/api/services/records/{action,jotai}.ts`, `mobile/@types/records/type.ts`, endpoints in `mobile/api/api-config.ts`
- `mobile/components/common/` (`segmented-control`, `status-pill`, `list-group`, `list-row`)

## Not done

- Repairs, papers and condition reports are built on the tenancy detail and the repair screen: see [Mobile repairs](mobile-repairs.md) and [Mobile tenancy](mobile-tenancy.md).
- Landlord actions on repairs and papers, and the landlord's own Properties tab (phases 4 and 5).
- Showing a count badge on the tab when something needs the person's answer.
