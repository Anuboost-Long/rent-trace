# Mobile Home

## Status — 1 December 2026

Built and seen in the browser against a throwaway copy of the database, as a landlord and as a tenant. Not tested on a phone. The tenant Home was seen with one current tenancy only.

## Goal

Signed-in people land on a Home tab with a summary of their rentals, instead of the Explore list. Explore is the second tab. Guests still start on Explore, because Home is hidden until sign-in.

## How it works

Tab order for signed-in people: Home, Explore, Tenancy (tenants) or Properties (landlords), Records, Me. After logging in, the app opens Home.

**Landlord Home**

- Greeting and today's date.
- A summary card: estimated rent each month from current tenancies (weekly, fortnightly and monthly rents converted to a month), and how many units are occupied.
- Needs your attention, showing only what is waiting: reports to review, invitations waiting, contact requests, open repairs, tenancies ending in 60 days. Each row opens its screen. When nothing waits it says "You're all caught up".
- Recent updates (the latest three notifications) and Shortcuts: new property, new tenancy, tenancies, tradespeople, browse rentals.

**Tenant Home**

- Greeting, then the current home as a tenancy card (rent, bond, start date, progress), and a Lease row (days left, or Ongoing).
- Needs your attention: invitations waiting, papers that need an answer, open repairs.
- Recent updates and Shortcuts: repairs and papers, contact requests, browse rentals.
- With no tenancy yet: an empty state with a Browse rentals button.

The Properties tab no longer carries the stat tiles or the Manage list. Like Explore, it has a header that shrinks as the list scrolls: the title, summary line and status chips fade away and the search bar slides up beside the logo, with a New property button and the notification bell kept in view. Below it is the property list, which loads more as you reach the end.

## Source locations

- `mobile/app/(tabs)/home.tsx`: picks the landlord or tenant Home by role.
- `mobile/components/home/`: `landlord-home.tsx`, `tenant-home.tsx`, `home-greeting.tsx`, `attention-list.tsx`, `recent-updates.tsx`.
- `mobile/utils/rent-helper.ts`: monthly rent and days-until helpers (tested in `__tests__/rent-helper.test.ts`).
- `mobile/app/(tabs)/properties.tsx`, `mobile/components/header/properties-header.tsx`: the Properties tab and its collapsing header (same animation values as `explore-header.tsx`). The collapse was not triggered in the browser test because the test account has one property.
- `mobile/app/(tabs)/_layout.tsx`, `mobile/app/index.tsx`, `mobile/utils/navigation-helper.ts`: tab order and where the app lands.
- Back end: `back-end/tenancies/resources/tenancy_summary.py` now returns `rent_amount` and `rent_frequency` on the landlord's tenancy list.

## Not done

- The monthly rent is an estimate from current tenancies' agreed rent. It is not a record of rent paid, because RentTrace does not take payments.
- Reports to review are counted per unit with a current tenancy, so a unit with no current tenancy is not counted.
- Home does not show pending rent changes or term changes waiting for a tenant.
