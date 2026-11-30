# Mobile explore and listing

## Status — 30 November 2026

In progress: Explore has a scroll-linked discovery surface that changes from a full browse view to a compact search and filter bar. A Reanimated UI-thread crash was corrected and is awaiting simulator verification. The filters sheet is being moved onto the shared gesture-driven sheet used by the mobile UI. Previously built: a calmer discovery hierarchy, contextual tenancy row, compact results heading and 16:10 listing imagery. Previously seen in Chrome against the real back end: the list with photos and the count, a listing with its gallery and units, the guest and
tenant buttons. **Not exercised:** the filters sheet, the type chips changing results, paging, sending a contact request, the landlord
message, the not-found state and the empty search state.

## Goal

Anyone can look for a rental without an account. A tenant can ask a landlord for contact; a guest is asked to log in first and returns to
the listing afterwards.

## How it works

- **Explore** (`/explore`) is the home tab. Its header shows the RentTrace logo, a Log in button for guests and the notification bell, then the large title "Find a rental" with a greeting for signed-in people.
  opens Log in). It starts expanded with the browse title, search and property-type controls, then collapses to a smaller logo, utility
  icons and a compact search/filter row as the list scrolls. Below it: a
  contextual tenancy row for tenants with one, a search field (suburb, postcode or name, debounced 400 ms), a
  fading row of chips (Filters, then All, House, Apartment, Townhouse, Unit, Studio, Room), a compact results heading and listing cards.
- **Filters** (sheet): a shared custom sheet fades its backdrop, springs from the bottom and can be dismissed by its close control, backdrop or downward drag. It contains rent per week (minimum and maximum, digits only, error if the minimum is above the maximum) and sort (Newest, Rent:
  low to high, high to low). "Show rentals" applies, "Clear filters" resets the draft. The Filters chip shows how many are set.
- **Cards** show the cover photo, "From" rent when there are several units, title, suburb and the type and unit count. The whole card is
  one press target.
- **States:** skeleton cards on first load, "No rentals match" with Clear filters, "No rentals are listed yet", an error banner with Try
  again ("We couldn't load rentals. This doesn't mean there are none."), pull to refresh, a spinner while the next page loads. Results page
  at 12 and load more near the end. A newer search replaces an older one in flight.
- **Listing** (`/listing/[id]`), redesigned 30 Nov 2026 to carry the web page's content in a premium layout: a full-bleed square hero carousel
  under a floating round back button (the header is transparent), a "1 / 4" badge, and tap to open a full-screen photo viewer (swipe, caption,
  close). The content sheet rises over the photo with rounded top corners: type pill, title, location with a pin, a facts card (rent or "From",
  units, photos), "About this place" (collapsed to five lines with Read more), then "Available units" or "The unit": a card per unit with its name,
  type, rent, an "Available now" pill, its own description and its own photo strip that opens the viewer. After a request is accepted a
  "Landlord contact" card shows the landlord's name with tap-to-email and tap-to-call. A quiet row says who listed it and that only published
  details are shown. Pull to refresh. A removed listing shows "This rental is no longer listed".
- **A bar pinned to the bottom** shows the price ("From" when there are several units) and the one action, which depends on who looks: a guest,
  "Log in to get in touch" (returns to this listing); a tenant, "Request contact" or, after one, a disabled "Request sent" or "Request accepted";
  a landlord, a disabled "Tenants only" with a note.
- **Request contact** (sheet): optional unit when there are several, a message up to 1000 characters, and the disclosure that the landlord
  sees the message and name and gets email and phone only on acceptance. Errors from the API show under the message or in a banner.
- Photos come from API routes that need the client key, so `RemoteImage` sends it on devices and fetches a blob on web.
- The API has no bedrooms, bathrooms, bond or available-from fields, so those filters from the old design are not built.

## Source locations

- `mobile/app/(tabs)/explore.tsx`, `mobile/app/(main)/listing/[id].tsx`.
- `mobile/components/app/` (`listing-card`, `listing-filters-sheet`, `photo-gallery`, `photo-viewer`, `listing-unit-card`, `listing-action-bar`, `contact-card`, `contact-sheet`), `components/header/explore-header.tsx`,
  `components/bottomsheet/bottom-sheet.tsx`, `components/common/` (`chip`, `fading-scroll`, `remote-image`, `read-more`),
  `components/input/search-input.tsx`.
- `mobile/api/services/listing/`, `mobile/api/services/contact/`, `mobile/hooks/useListingSearch.ts`, `useContactRequestForm.ts`,
  `mobile/constants/resources/listing-resource.ts`, `mobile/@types/listing/`, `mobile/@types/contact/`.
- Web equivalents: `admin/app/(site)/properties/`, [Public listings](public-listings.md), [Contact requests](contact-requests.md).

## Acceptance criteria

- Browse keeps search, filters, refresh, paging, tenancy navigation and all loading/error/empty states unchanged.
- The control area reads as one calm discovery flow without nested cards or competing accent treatments.
- Listing cards remain easy to scan from a 320 px viewport upward, with an image-led hierarchy and a visible results count.
- The discovery surface expands and collapses with the list scroll, visibly scales the wordmark down and leaves search and filters usable
  in its compact state.

## Not done

- Saved searches, a map, suburb suggestions (the places endpoint exists), sharing a listing.
- Listing a tenant's contact requests and cancelling one (phase 2).
