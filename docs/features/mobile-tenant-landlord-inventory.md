# Mobile tenant and landlord screen inventory

## Status — 30 November 2026

Planning inventory based on the current web routes, shared components and feature documents. No mobile product screens have been implemented or verified: `mobile/` currently contains the Expo starter. Checkboxes below mean mobile work remains; they do not imply a new backend feature already exists. The web sources were inspected, but the current signed-in experiences were not walked through in this inventory pass. Feature documents contain historical status notes, so confirm against the current code and API when implementing.

## Goal

Give tenants and landlords access on iOS and Android to the same relevant actions, information and safeguards as the current web app. This inventory describes product destinations and flows; a mobile design may combine them into tabs, sheets or nested screens without losing capabilities.

## How it works

### Scope and reading the checklist

- The web app is the feature reference, including public browsing, account access and shared workflows around a tenancy. Role-specific access, ownership checks, available actions and state transitions remain controlled by the API.
- A checklist entry describes mobile parity to build, not a claim that it already exists in mobile. The screens named below are logical destinations, not a mandated navigation structure.
- All lists, details and forms need loading, empty, error/retry and permission-denied or unavailable states where applicable. Preserve server-side pagination, filters, unsaved-input handling, confirmations and validation. Avoid inventing data when a related request fails.
- Tenant and landlord users must only see records and actions the existing APIs allow. Avoid showing private landlord notes or contact details before sharing is allowed.
- Support accessibility, keyboard and screen readers, readable type, safe areas, touch targets, reduced motion, network interruptions, file access and time zones. Mobile platform-specific behaviours below are implementation requirements to plan and validate, not claims about the web.

### Shared entry, authentication and account

- [ ] **Welcome and public access:** reach rental browsing without signing in; explain why signing in is needed for a tenant contact request.
- [ ] **Sign in:** email/password, Google, loading and errors, session-ended recovery; return to the intended destination after authentication where possible.
- [ ] **Sign up and verify:** names, email, password, tenant/landlord role, verification notice, resend and verification-link outcome, including expired/invalid links.
- [ ] **Google onboarding:** finish first and last name and select tenant or landlord if the account needs onboarding. Respect the account's existing sign-in method.
- [ ] **Forgot and reset password:** request reset, open the email link, handle invalid/expired links, password validation and optional sign-out of other sessions. Support an authenticator/backup-code step when the API requires it.
- [ ] **Two-step flow when required:** authenticator setup and verification, backup codes and recovery-code entry; do not require it unconditionally for tenants or landlords.
- [ ] **Account/profile:** view and edit name and phone, view immutable email, stage and save or cancel profile picture changes, remove picture. JPEG/PNG up to 10 MB per existing API.
- [ ] **Security and sign-out:** change password with required current credentials, optional sign-out of other devices, confirmation before signing out, expired session and reauthentication.
- [ ] **Session and links:** secure token storage and refresh, prevent signed-in content from persisting after sign-out, restore deep links after sign-in, handle email verification/reset/invitation links and notification destinations. Exact native link configuration, OAuth redirects and mobile session handling need design and integration validation.

Sources: `admin/app/auth/`, `admin/app/verify-email/`, `admin/app/reset-password/`, `admin/app/(app)/account/`, `admin/app/(app)/invitations/accept/`; [Authentication](authentication.md), [Account and onboarding](account-and-onboarding.md), [Profile pictures](profile-pictures.md).

### Public listings and tenant contact requests

- [ ] **Browse rentals:** paginated results and search, state/suburb, property type, weekly minimum/maximum rent and sort. Support loading, no results and clearing filters.
- [ ] **Listing details:** property description, location, photo gallery, available units with rent and unit photos, and limited listed-by identity. Do not show unavailable/occupied units as available.
- [ ] **Request contact:** signed-in tenant selects an optional available unit, writes a 1–1000 character message, sees the disclosure about which details become shared, and handles duplicate and pending-limit errors. Show the current request state where one already exists.
- [ ] **Tenant contact requests:** list status and message; cancel a pending request; show landlord contact information only after acceptance and remove access when revoked.
- [ ] **Landlord contact requests:** paginated/status-filtered list, review message and applicant, accept or decline pending requests and revoke accepted requests with confirmation. Show applicant contact details only while accepted.

Sources: `admin/app/(site)/properties/`, `admin/app/tenant/requests/`, `admin/app/(app)/landlord/requests/`, `admin/components/contact-requests/`; [Public listings](public-listings.md), [Contact requests](contact-requests.md).

### Tenant home, tenancies and housemates

- [ ] **Tenant home:** greeting, pending invitations, current tenancies with property/unit, address, landlord name, dates, rent and bond; links to tenancy, active-tenancy issue reporting, rental history and rental browsing when empty.
- [ ] **Tenancy list and history:** pending invitations, current and past tenancies, status and identifying details. Former tenancies remain readable according to API access.
- [ ] **Accept invitation:** in-app pending invitation and email-link entry; show valid, expired, revoked, wrong-account and already-answered outcomes. Differentiate joined from waiting for landlord approval for housemate requests.
- [ ] **Tenancy detail:** property/unit, address, dates, reference, landlord name, current rent/bond, joined/left dates and status. Surface term-change decisions, people, providers, papers, conditions, evidence and admin requests described below.
- [ ] **People and housemates:** show current members, primary tenant, capacity and existing invitation/approval status. Eligible current tenants can invite a housemate and see waiting, approved and finished states; handle full units and closed tenancies.
- [ ] **Rent and bond changes:** compare current and proposed terms, show approval status and expiry, let an eligible tenant approve or decline, and show the outcome/history. Do not claim an increase applied before required approvals.
- [ ] **Linked tradespeople:** show the details the tenant is allowed to see for the tenancy's current property; do not reveal private contract notes.

Sources: `admin/app/tenant/`, `admin/components/tenancies/my-tenancy-detail.tsx`, `tenant-home.tsx`, `tenancy-people.tsx`, `term-change-review.tsx`, `admin/components/providers/tenant-providers.tsx`; [Tenant tenancies](tenant-tenancies.md), [Tenant invitations](tenant-invitations.md), [Housemate invitations](housemate-invitations.md), [Rent change approval](rent-change-approval.md).

### Landlord dashboard, properties and units

- [ ] **Landlord overview:** show landlord-scoped property and unit counts, active and total tenancies, invitations waiting and expired, tenancies ending within 60 days, and the tenancy status breakdown. Link to the relevant lists and handle missing data and empty states.
- [ ] **Property directory:** search and status filter, paginated results, property, owner, type, unit count and status as relevant to the landlord view; open a property and create one when permitted.
- [ ] **Create/edit property:** address/location, property type and status, public description and private notes, validation and save/cancel. Ownership is set by the existing landlord flow.
- [ ] **Property details:** address, status, owners, public and private information, associated units, listing status, files and linked tradespeople; edit and start a new tenancy when permitted.
- [ ] **Listing controls:** see and change public listing status, understand why a property or unit cannot go live, and open its public listing when available.
- [ ] **Property and unit files:** upload, preview/open and remove permitted photos and PDFs; distinguish property from unit files, cover image and ordering as supported by the current web controls; handle supported formats and size limits.
- [ ] **Units:** add, view and edit unit details, advertised rent, type, capacity and public visibility; manage permitted occupancy changes and display server errors when active tenancy rules prevent changes. Support removal only where the landlord UI/API allows it and explain conflicts.
- [ ] **Unit conditions:** landlord creates, edits and removes condition notes and chooses whether each is shown to tenants. Tenant sees only the shared notes.
- [ ] **Property tradespeople:** link an existing provider or create one, see linked providers and unlink when allowed.

Sources: `admin/app/(app)/landlord/properties/`, `admin/components/properties/`, `admin/components/conditions/unit-conditions.tsx`, `admin/components/providers/property-providers-section.tsx`, `admin/components/overview/`; [Properties](properties.md), [Unit rent](unit-rent.md), [Listing status](listing-status.md), [Unit conditions](unit-conditions.md), [Service providers](service-providers.md).

### Landlord tenancies and invitations

- [ ] **Tenancy directory:** paginated/searchable list, status filter and tenancy detail links.
- [ ] **Create tenancy:** choose owned property and unit, dates, rent/frequency, bond and notes; support property preselection and unit rent defaults; show validation and creation result.
- [ ] **Tenancy detail:** status, property/unit, people, dates, terms, private notes, current tenants, invitations, documents, condition reports, admin requests and term history.
- [ ] **Edit terms and lifecycle:** edit permitted dates, rent, bond and notes; show when an increase requires approval; start, end or cancel with confirmation and API errors. Respect draft/active/ended/cancelled restrictions and overlap/tenant requirements.
- [ ] **Tenant invitations:** invite by email, show status, resend and revoke where allowed. Approve or decline tenant-initiated housemate requests and show both approval steps and capacity.
- [ ] **Rent/bond proposal:** view the outstanding proposal, each tenant's decision and expiry; withdraw when permitted; show history including declined or withdrawn proposals.

Sources: `admin/app/(app)/landlord/tenancies/`, `admin/components/tenancies/`; [Landlord tenancies](landlord-tenancies.md), [Tenancy lifecycle](tenancy-lifecycle.md), [Tenancy terms](tenancy-terms.md), [Rent change approval](rent-change-approval.md), [Housemate invitations](housemate-invitations.md).

### Maintenance and tradespeople

- [ ] **Maintenance list:** tenant and landlord scoped issues, search/filter/pagination as offered by the respective web list, status and priority; open issue detail.
- [ ] **Tenant report issue:** select eligible active tenancy/unit, title, description, priority and optional trade; handle validation and no eligible tenancy.
- [ ] **Issue detail:** issue information, status timeline, rejected closure history, photos, receipts, assigned tradesperson and visit status. Show only server-permitted actions.
- [ ] **Landlord progress:** acknowledge, start work, book an eligible provider and mark a visit done; allow direct closure only when the API permits it.
- [ ] **Closure agreement:** either side proposes outcome and reason, the opposite side approves or rejects, proposer can withdraw; show pending, rejection, stale and resolved states.
- [ ] **Photos and receipts:** preview/add allowed issue photos, remove only one's own while allowed; open or add a linked receipt through the papers flow. Respect JPEG/PNG, 10 MB and per-issue limits.
- [ ] **Landlord tradespeople:** list/search/filter, create, view and edit a provider, manage details/categories and property links, and remove/deactivate only where the existing UI/API permits it. Confirm exact field and destructive-action rules from source before implementing.

Sources: `admin/app/tenant/maintenance/`, `admin/app/(app)/landlord/maintenance/`, `admin/app/(app)/landlord/providers/`, `admin/components/maintenance/`, `admin/components/providers/`; [Maintenance](maintenance.md), [Service providers](service-providers.md), [Documents](documents.md).

### Papers, conditions and requests for review

These are currently embedded in tenancy or issue details; mobile may present dedicated screens or sheets but must retain context.

- [ ] **Papers list and detail:** type, title, status, files, flag reason, current and earlier versions; securely open/download PDF/JPEG/PNG with appropriate access.
- [ ] **Landlord papers:** publish supported document types for a tenancy and add versions; request an admin decision on a flagged or expired version when allowed.
- [ ] **Tenant papers:** upload notice, receipt or other on an eligible tenancy; confirm or flag a version requiring consent, provide a flag reason and ask an admin to decide a flagged/expired version when allowed. Tenants cannot add versions or upload landlord-only types.
- [ ] **Tenant condition evidence:** view shared landlord notes and own reports; submit evidence with supported photos, view status and decision, withdraw where allowed, and respond to a landlord's information request with a message and photo when supported.
- [ ] **Landlord evidence review:** inspect reports, photos and question/answer history; approve, reject with required reason, request more information or escalate when eligible. Respect expiry and stale/answered states.
- [ ] **Corrections and removal:** eligible parties request correction/removal of supported condition records, supply required wording/reason, track status and admin decision, and withdraw pending requests where allowed. Do not offer these actions on unsupported records or duplicates already pending.

Sources: `admin/components/documents/`, `admin/components/conditions/`, `admin/components/requests/`, `admin/components/tenancies/my-tenancy-detail.tsx`, `tenancy-detail.tsx`; [Documents](documents.md), [Reviews](reviews.md), [Unit conditions](unit-conditions.md).

### Notifications and cross-cutting mobile work

- [ ] **Inbox:** unread count, chronological list, unread filter, mark an item read on opening, mark all read and navigate to the correct tenant or landlord destination. Handle deleted/inaccessible target and a signed-out recipient.
- [ ] **Native notifications:** decide whether push is needed separately from web parity; the existing documented implementation is an in-app inbox with polling, not proof of a push delivery service. Design registration, permission prompts, delivery and deep links only after the backend capability is confirmed.
- [ ] **Files and device integration:** camera/photo library and file picker permissions, upload progress/retry, secure document preview/download, external email/phone actions, deep links and platform permission denial. Do not assume offline uploads or background delivery exist.
- [ ] **Quality and release:** role and ownership isolation, secure storage, API errors, loading/empty states, accessibility, small screens/tablets, rotation, slow/offline network, session expiry, pagination, real-device iOS/Android testing and production configuration.

Sources: `admin/app/tenant/notifications/`, `admin/app/(app)/landlord/notifications/`, `admin/components/notifications/`, `admin/api/services/`; [Notifications](notifications.md), [Action alerts](action-alerts.md).

### Suggested implementation order and acceptance

1. Establish native app shell, shared design components, API/session handling, auth, account, role routing and deep links.
2. Build public browsing, tenant/landlord home, tenancy and property read flows, inbox, lists and navigation.
3. Add contact requests, tenancy invitations and lifecycle, properties/units and landlord provider management.
4. Add maintenance, photos/receipts, terms approvals, documents, condition evidence, corrections and removals.
5. Walk through both roles against real API data and test all state transitions, permissions, validation, empty/error states and device-specific file/link flows. Preserve existing backend rules rather than duplicating authorization in the client.

Acceptance: every applicable checklist item is implemented or explicitly deferred; each web action and relevant state has a mobile destination; tenant/landlord data stays scoped; API failures are visible; and both iOS and Android flows are verified with documented test results. Priorities are a proposed sequence, not a claim that later items are optional for parity.

## Source locations

- Mobile starter: `mobile/src/app/`, `mobile/package.json`.
- Tenant web: `admin/app/tenant/`; landlord web: `admin/app/(app)/landlord/`.
- Shared web and public flows: `admin/components/`, `admin/app/(site)/`, `admin/app/auth/`, `admin/app/(app)/account/`, `admin/app/(app)/invitations/accept/`.
- API and domain rules: `back-end/` and the linked feature documents above.

## Not done

- No mobile screens, navigation, API integration or native delivery have been implemented by this inventory.
- No full signed-in walkthrough was performed for this inventory; web docs contain historical notes that can conflict with newer code. Verify each workflow and current API contract while building.
- Push notifications, offline support, native authentication/deep-link integration and file previews need technical decisions and platform testing. They are not established web parity features.
- Features absent from the existing product, including rent payments, bond lodgement, chat, changing email and self-service tenant departure, are outside current parity unless separately requested.
