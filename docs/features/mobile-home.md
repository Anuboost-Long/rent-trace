# Mobile Home

## Status — 1 December 2026

Built and seen in the browser against a throwaway copy of the database, as a landlord and as a tenant. Not tested on a phone. The tenant Home was seen with one current tenancy only.

## Goal

Signed-in people land on a Home tab with a summary of their rentals, instead of the Explore list. Explore is the second tab. Guests still start on Explore, because Home is hidden until sign-in.

## How it works

Tab order for signed-in people: Home, Explore, Tenancy (tenants) or Properties (landlords), Records, Me. After logging in, the app opens Home.

Each Home has one loud element, a deep-blue gradient hero card (white text, readable in light and dark), with quiet content around it.

**Landlord Home**

- Greeting with today's date and the notification bell.
- Hero: estimated rent each month from current tenancies (weekly, fortnightly and monthly rents converted to a month), an occupancy bar ("1 of 3 units occupied"), and counts of properties, units and tenancies.
- A strip of four round actions: new property, new tenancy, tradespeople, browse rentals.
- Needs your attention: one tinted card per waiting item with a count badge (reports to review, invitations, contact requests, open repairs, tenancies ending in 60 days). With nothing waiting it shows a green "You're all caught up" card.
- Your properties: a sideways carousel of photo cards (each property's cover photo, or a placeholder) with name, suburb and unit count.
- Recent updates: a compact feed of the latest three notifications with an unread dot and date.

**Tenant Home**

- Greeting and bell, then the hero: the home's name and address, rent and bond, and lease progress ("Month 2 of 12 · 40 days left", or "Ongoing lease since ..."). Tapping it opens the tenancy. With several homes it says how many more are in Tenancy.
- A strip of four round actions: report an issue, papers (both open the tenancy), records, browse rentals.
- Needs your attention and Recent updates, as above (invitations, papers waiting, open repairs).
- With no tenancy yet: an empty state with a Browse rentals button.

The Properties tab no longer carries the stat tiles or the Manage list. Like Explore, it has a header that shrinks as the list scrolls: the title, summary line and status chips fade away and the search bar slides up beside the logo, with a New property button and the notification bell kept in view. Below it is the property list, which loads more as you reach the end.

## Source locations

- `mobile/app/(tabs)/home.tsx`: picks the landlord or tenant Home by role.
- `mobile/components/home/`: `landlord-home.tsx`, `tenant-home.tsx`, `hero-card.tsx`, `quick-actions.tsx`, `attention-list.tsx`, `property-strip.tsx`, `home-greeting.tsx`, `recent-updates.tsx`.
- `mobile/utils/rent-helper.ts`: monthly rent and days-until helpers (tested in `__tests__/rent-helper.test.ts`).
- `mobile/app/(tabs)/properties.tsx`, `mobile/components/header/properties-header.tsx`: the Properties tab and its collapsing header (same animation values as `explore-header.tsx`). The collapse was not triggered in the browser test because the test account has one property.
- `mobile/app/(tabs)/_layout.tsx`, `mobile/app/index.tsx`, `mobile/utils/navigation-helper.ts`: tab order and where the app lands.
- Back end: `back-end/tenancies/resources/tenancy_summary.py` now returns `rent_amount` and `rent_frequency` on the landlord's tenancy list.

## Not done

- The monthly rent is an estimate from current tenancies' agreed rent. It is not a record of rent paid, because RentTrace does not take payments.
- Reports to review are counted per unit with a current tenancy, so a unit with no current tenancy is not counted.
- The tenant hero has no property photo, because the back end has no tenant-facing property photo endpoint. Landlords see photos in the carousel.
- Not yet seen in the iPhone simulator; judged in the browser at phone width only.
- Home does not show pending rent changes or term changes waiting for a tenant.
