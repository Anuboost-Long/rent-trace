# Mobile browse and listing

## Status — 30 November 2026

Built. Seen in Chrome against the real back end: the list with photos and the count, a listing with its gallery and units, the guest and
tenant buttons. **Not exercised:** the filters sheet, the type chips changing results, paging, sending a contact request, the landlord
message, the not-found state and the empty search state.

## Goal

Anyone can look for a rental without an account. A tenant can ask a landlord for contact; a guest is asked to log in first and returns to
the listing afterwards.

## How it works

- **Browse** (`/browse`) is the home tab. Header from the navigator (`BrowseHeader`: greeting, or a Log in button for guests). Below it: a
  card to the tenancy for tenants with one, a search field (suburb, postcode or name, debounced 400 ms), a fading row of chips
  (Filters, then All, House, Apartment, Townhouse, Unit, Studio, Room), the count, and listing cards.
- **Filters** (sheet): rent per week (minimum and maximum, digits only, error if the minimum is above the maximum) and sort (Newest, Rent:
  low to high, high to low). "Show rentals" applies, "Clear filters" resets the draft. The Filters chip shows how many are set.
- **Cards** show the cover photo, "From" rent when there are several units, title, suburb and the type and unit count. The whole card is
  one press target.
- **States:** skeleton cards on first load, "No rentals match" with Clear filters, "No rentals are listed yet", an error banner with Try
  again ("We couldn't load rentals. This doesn't mean there are none."), pull to refresh, a spinner while the next page loads. Results page
  at 12 and load more near the end. A newer search replaces an older one in flight.
- **Listing** (`/listing/[id]`): photo carousel (the frame owns the radius), rent, title, suburb, type pill, units with rent and
  availability, description, who listed it, and the note that only published details are shown. Pull to refresh. A removed listing shows
  "This rental is no longer listed".
- **The bottom button depends on who looks:** guest, "Log in or create an account" (returns to this listing); tenant, "Request contact" or,
  after one, a disabled "Request sent" or "Request accepted"; landlord, a note that only tenants can request contact.
- **Request contact** (sheet): optional unit when there are several, a message up to 1000 characters, and the disclosure that the landlord
  sees the message and name and gets email and phone only on acceptance. Errors from the API show under the message or in a banner.
- Photos come from API routes that need the client key, so `RemoteImage` sends it on devices and fetches a blob on web.
- The API has no bedrooms, bathrooms, bond or available-from fields, so those filters from the old design are not built.

## Source locations

- `mobile/app/(tabs)/browse.tsx`, `mobile/app/(main)/listing/[id].tsx`.
- `mobile/components/app/` (`listing-card`, `listing-filters-sheet`, `photo-gallery`, `contact-sheet`), `components/header/browse-header.tsx`,
  `components/common/` (`chip`, `fading-scroll`, `remote-image`), `components/input/search-input.tsx`.
- `mobile/api/services/listing/`, `mobile/api/services/contact/`, `mobile/hooks/useListingSearch.ts`, `useContactRequestForm.ts`,
  `mobile/constants/resources/listing-resource.ts`, `mobile/@types/listing/`, `mobile/@types/contact/`.
- Web equivalents: `admin/app/(site)/properties/`, [Public listings](public-listings.md), [Contact requests](contact-requests.md).

## Not done

- Saved searches, a map, suburb suggestions (the places endpoint exists), sharing a listing.
- Listing a tenant's contact requests and cancelling one (phase 2).
