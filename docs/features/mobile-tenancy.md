# Mobile tenancy

## Status — 30 November 2026

Built for tenants. The data and the first version were seen in Chrome against the real back end; the screen was then restyled in the new
design and has not been looked at again. **Not exercised:** switching between several tenancies and the empty state.

## Goal

A tenant sees their tenancy at a glance: where, how long, rent and bond, who is on it and what the landlord shared about the condition.

## How it works

- **Tenancy** (`/tenancy`, tenants only; guests see the log in gate, landlords do not get the tab). Header "Your tenancy" from the navigator.
- A fading row of chips switches tenancy when there is more than one. The card shows the status, month of the term, place, a progress bar
  from start to end, and rent and bond. Under it: Details (landlord, reference, joined), People (names, primary tenant marked) and
  Condition of the unit (the notes the landlord chose to share, or an empty state).
- States: skeletons on first load, an error banner with Try again, "No tenancy yet" with a Browse rentals button, pull to refresh. People and
  condition notes show a skeleton until the detail loads.
- Browse also shows a card to this tab for a tenant with a tenancy.

## Source locations

- `mobile/app/(tabs)/tenancy.tsx`, `mobile/components/app/tenancy-card.tsx`.
- `mobile/api/services/tenancy/`, `mobile/hooks/useAppData.ts`, `mobile/constants/resources/tenancy-resource.ts`, `mobile/@types/tenancy/`.
- Web equivalents: [Tenant tenancies](tenant-tenancies.md), [Tenant area](tenant-area.md).

## Not done

- Everything else on the web tenancy page: rent and bond change approval, housemates and invitations, tradespeople, papers, condition
  evidence, corrections and removals (phases 2 and 3). Accepting an invitation.
