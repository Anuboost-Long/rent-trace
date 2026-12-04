# Mobile contact requests

## Status — 1 December 2026

Tenant side built. The screen was seen empty in Chrome (the test tenant has no requests). **Not exercised:** a list with requests, the landlord's contact card after acceptance, cancelling a pending request.

## Goal

A tenant sees every rental they asked a landlord about, what the landlord answered, and the landlord's contact details once a request is accepted. Sending a request is on the listing ([Mobile explore and listing](mobile-browse-rentals.md)).

## How it works

- **Your contact requests** is a row at the bottom of the Tenancy tab and opens `/requests` (pushed, header "Contact requests").
- Filter chips: All, Waiting, Accepted, Declined, Cancelled, Revoked.
- Each request shows the rental (tap to open the listing), the unit, a status pill, the message and the sent date. A waiting request has **Cancel request**, which asks to confirm. An accepted request also shows the landlord's name with tap-to-email and tap-to-call.
- States: skeleton, an empty state that links to Explore, pull to refresh.
- Notifications about a request (accepted, declined, revoked) open this screen.

## Source locations

- `mobile/app/(main)/requests.tsx`, `mobile/components/app/contact-card.tsx`
- `mobile/api/services/contact/` (`handleGetContactRequests`, `handleCancelContactRequest`)

## Not done

- No known gaps on the tenant side. The landlord side (accept, decline, revoke) is in [Mobile landlord](mobile-landlord.md).
