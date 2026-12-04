# Mobile landlord

## Status — 1 December 2026

Landlord screens built for phases 4 and 5. Seen in Chrome against the real back end as the test landlord: the Properties tab with its overview tiles, the property detail (overview, units, files), the tenancies list, a tenancy's overview, papers and condition reports, contact requests, tradespeople, and a repair with its landlord actions. **Not exercised** (each changes real data or emails people): creating or editing a property, unit, tenancy or tradesperson, inviting tenants, accepting or declining a contact request, publishing a paper, deciding a condition report, booking a tradesperson, and uploading property files.

## Goal

Landlords run their properties from the phone with the same actions as the web app's landlord area: see what needs them, manage properties and units, run tenancies, answer contact requests, handle repairs and reports, and keep their tradespeople.

## How it works

- **Tabs for a landlord:** Explore, Properties, Records, Me. Properties replaces the tenant's Tenancy tab.
- **Properties tab:** overview tiles (properties, units, current tenancies, invitations waiting, tenancies ending in 60 days, open repairs; a tile glows when something is waiting and opens its list), a Manage group (Tenancies, Contact requests, Tradespeople), then the property list with search, status chips and Show more.
- **Property** (`/property/[id]`): header with type, status and listing pills, Edit and New tenancy, then tabs.
  - **Overview:** the public listing card (status, hint, change it with chips and Update listing, View public listing, locked when an admin suspended it), public description, private notes, owners, dates.
  - **Units:** a card per unit with type, rent, occupancy and listing visibility; change occupancy (vacant, partly occupied, unavailable), Edit (sheet), Remove, Add a unit.
  - **Files:** choose the property or a unit, Add photos or Add a document; photos in a grid with a Cover badge; tap a file to edit its caption, make it the cover photo, open or share it, or remove it.
- **New and edit property** (`/property/new`, `/property-edit/[id]`): address, state, postcode, type, status when editing, public description, private notes.
- **Tenancies** (`/tenancies`): count, search, status chips, cards with status, dates, tenants and waiting invitations, New tenancy.
- **New and edit tenancy:** choose a property and unit (rent and frequency are filled from the unit), dates, rent, bond, notes. A higher rent or bond on a running tenancy needs the tenants' approval.
- **Tenancy** (`/landlord-tenancy/[id]`): status and reference, then tabs.
  - **Overview:** a waiting rent or bond change with each tenant's answer and Withdraw, terms, private notes, Edit terms, and the lifecycle buttons (Start tenancy for a draft, Cancel tenancy before it starts, End tenancy while active), each confirmed first. Rent and bond history.
  - **People:** tenants, invitations with status and who they wait on, Approve or Decline a tenant's housemate request, Resend, Revoke, and Invite a tenant (email and primary tenant switch).
  - **Papers:** every paper for the unit with its confirmation status; Publish a paper (agreement, condition report, notice, receipt or other), add a new version, open files, and Ask an admin to decide a flagged or expired one.
  - **Condition:** tenant reports to review (approve, reject with a reason, ask for more information, escalate; photos and the question and answer thread). On an approved, rejected or withdrawn report the landlord can ask an admin to correct it (approved only) or remove it, sees "Waiting for an admin" while one is open, and sees all requests for the unit under Requests to an admin, with Withdraw on their own and the landlord's condition notes for the unit with a Show to tenants switch.
- **Contact requests** (`/landlord-requests`): status chips, each request with the tenant, the rental, the message, Accept, Decline and Revoke (each explains what the tenant sees), and the tenant's email and phone once accepted.
- **Tradespeople** (`/providers`, `/provider/new`, `/provider/[id]`): search and kind-of-work chips, cards with contact details and kinds of work, a form with categories and the properties they work on, and Remove.
- **Records tab for landlords:** Maintenance (every repair) and Reports (all tenant condition reports waiting on or decided by the landlord).
- **Repair** (`/issue/[id]`): the landlord sees the actions the API allows right now: Acknowledge, Start work, Book a tradesperson (from the ones linked to the property, with an optional visit date), Mark the visit done, Close this issue when nobody lives there, and propose, approve or reject a closing. Receipts come from the landlord's papers for the unit.
- **Notifications** open their destination: contact requests, repairs and tenancies.

## Source locations

- `mobile/app/(tabs)/properties.tsx`, `mobile/app/(main)/{property,property-edit,tenancies,tenancy-new,tenancy-edit,landlord-tenancy,landlord-requests,providers,provider}/`, `mobile/app/(main)/issue/[id].tsx`
- `mobile/components/landlord/` (stat tile, property card and form, unit and file sheets, tenancy form and cards, invite sheet, papers, evidence review, unit conditions, provider form), `mobile/components/app/issue-landlord-actions.tsx`
- `mobile/api/services/landlord/` (`action`, `jotai`, `paged`, `property-action`, `tenancy-action`, `paper-action`, `review-action`, `provider-action`), `mobile/@types/landlord/type.ts`, `mobile/constants/resources/landlord-resource.ts`

## Not done

- Deleting a property, changing a property's owners, and showing linked tradespeople on the property screen.
- A separate unit screen: units are edited in a sheet on the property screen.
- Admin screens are not planned for mobile. Push notifications are in [Push notifications and EAS](push-notifications.md).

## Choosing a suburb

In the property form the State chips come first. The Suburb field is switched off until a state is chosen, then searches that state's suburbs through `GET locations/suburbs/?state=&q=` and lists up to six matches with their postcodes. Picking one fills the suburb and postcode (the postcode can still be edited). Changing the state clears both. A suburb typed but not picked is refused with "Choose the suburb from the list." Source: `mobile/components/input/suburb-field.tsx`, used by `components/landlord/property-form.tsx` for both new and edit property. Seen working in the browser for new property; the empty-pick message and edit property were not exercised.

## Properties, property detail and add property

Redesigned to lead with the property's photo.

- **Properties tab:** each property is a photo card (cover photo, or a placeholder when it has none) with its listing status over the image, then its name, address, and type and unit count. The collapsing header is described in [Mobile home](mobile-home.md).
- **Property detail:** a full-width hero with the cover photo, listing status, kind, name and address, and a chip showing the photo count that opens the Files tab. Under it, a strip with units, occupied units and rent each month (from occupied units), then Edit and New tenancy, then the Overview, Units and Files tabs as before. In Files the cover photo is shown large with the other photos in a grid.
- **Add and edit property:** split into Where is it? (state, suburb from the list, postcode, street, unit), What is it? (the kind of property chosen from icon tiles, name, and status when editing) and Describe it (public description, private notes).
- **Source:** `components/landlord/property-card.tsx`, `property-photo.tsx`, `property-form.tsx`, `components/input/type-tiles.tsx`, `app/(main)/property/[id].tsx`, and `hooks/usePropertyCover.ts`, which looks up and remembers each property's cover photo (cleared whenever photos change).
- **Seen in the browser** with a property with two photos and one without, and a property created through the form. **Not yet seen on a phone or simulator.** Editing a property through the redesigned form and the units tab were not re-checked after the redesign.
- **New tenancy from a property:** the New tenancy button on the property screen opens the form with that property already chosen. If the property has one unit, that unit is chosen too and the rent and frequency fill from it. Opened from Home or the Tenancies list, the form starts empty as before. The property screen's photo also runs up behind the status bar with a floating back button, so there is no header seam across the image.

## New and edit tenancy form

Redesigned so the choices are visible, not typed.

- **What is being rented:** the property is a card with its cover photo, name and address, with a "Choose a different property" chip when there is more than one. Its units are selectable cards showing the unit's kind, rent, and whether it is occupied. A property with one unit has it chosen already. This section is hidden when editing.
- **Dates:** the start date has Today, In a week and Next month shortcuts; the end date has 6 months, 12 months, 2 years and No end date, worked out from the start (choosing one with no start date sets the start to today). Both dates can still be typed as year-month-day, because the project has no date picker yet.
- **Rent and bond:** a dollar icon on both amounts, a segmented control for weekly, fortnightly or monthly, and bond shortcuts for 2 or 4 weeks' rent worked out from the rent.
- **Source:** `components/landlord/tenancy-form.tsx`, `choice-card.tsx`, and `utils/date-helper.ts` (tested). Seen in the browser for new and edit; not seen on a phone. Creating the tenancy from the redesigned form was not submitted, and the Today, In a week and Next month shortcuts were not each exercised.

## Date picker and unit sheet

- **Date picker:** the start and end dates on the tenancy form open a calendar in a bottom sheet instead of being typed. The header steps month by month; tapping the month and year opens a month grid, and tapping again a year grid. Today is outlined, the chosen day is filled, days outside the allowed range are faded (the end date cannot be on or before the start), and nothing changes until Confirm. Today and Clear date (for the optional end date) sit in the footer. The field shows the date as "Sun, 14 Feb 2027". The Today, In a week, Next month and lease length shortcuts still work. Source: `components/date/calendar.tsx`, `date-picker-sheet.tsx`, `components/input/date-field.tsx`, and `utils/calendar-grid.ts` (tested), which follows the picker used in the Lazify and Mneme web apps.
- **Unit sheet:** Add a unit and Edit unit are grouped into About the unit (kind as icon tiles, name and number side by side, description) and Rent and people (rent with a dollar icon, a segmented control for how often it is paid, a plus and minus stepper for the most people, "No limit set" at zero), then the public listing switch with a description.
- **Sheet scrolling:** in every bottom sheet the drag-down-to-close gesture now sits on the handle and title only, not over the body, and the body shrinks and scrolls inside the sheet's maximum height. Before, a vertical drag on the content could be taken as a drag of the sheet and a long form could not scroll. The sheets were checked in the browser, which does not reproduce the phone's gesture conflict, so the scrolling needs confirming on the simulator.

## Portfolio report and tenancy feedback

- **Portfolio report** (`/portfolio`, opened from the Full portfolio report link on the Home card): estimated rent each month with properties, units and occupied units; a breakdown of tenancies by status as a bar and a legend; the tenancies ending in the next 60 days; and a row for each property with its photo, how many of its units are occupied, the rent each month, its tenants and its open repairs. Tapping a property opens it. Source: `app/(main)/portfolio.tsx`.
- **Occupancy on property cards:** each card in Properties shows Occupied, "2 of 3 occupied" or Vacant at the top right, and the Home carousel says "1 of 3 occupied". This needed `occupied_unit_count` on the back end's property list (`properties/resources/property_summary.py`, tested).
- **When a tenant accepts an invitation:** the landlord gets an "Invitation accepted" notification that opens the tenancy. A draft tenancy with a tenant shows Ready to start in the Tenancies list, a "Ready to start" card on Home, and a banner on the tenancy ("Kimlong joined. Start the tenancy...") with a Start tenancy button. Starting it makes the tenancy current and the unit occupied.
- **Fresh data on Home:** both Home screens reload each time you come back to them, because tabs stay mounted and used to load only once.
- **Repairs in the report:** how many repairs are open, a bar for each of the last 8 weeks showing how many were reported, and the open repairs by kind (the top four). Each property row also shows its open repairs, and a Ready to start chip when a tenancy there has a tenant but has not been started.
- **Recent updates in the report:** the latest notifications. The web's "recent actions" feed is admin-only (the API returns none for landlords), so this is the landlord's equivalent.
- **Not done:** the report does not chart rent over time, because RentTrace keeps no payment history; occupancy counts only units marked Occupied, which is why a started tenancy is what turns a unit occupied.

## Landlord tenancy detail

A photo hero (the property's cover photo, behind the status bar with a floating back button) shows the status, the property, the unit and the dates. Under it, a strip with rent, bond and the lease (days left, ongoing, or days until it starts) and an action row: Edit terms plus one action for the stage. A draft with a tenant says Start tenancy, a draft with none says Invite a tenant, and a current or finished tenancy has Edit terms only. The People tab shows a badge for invitations waiting and Condition shows one for reports to review. Tenants are listed with their initials. Ending and cancelling live in a Manage list at the bottom of Overview. Source: `app/(main)/landlord-tenancy/[id].tsx`. Seen in the browser.

## Rent over time, and finding tenancies

- **Rent over time:** the portfolio report has a bar for each month (the last 11, this one and the next 3) showing the rent agreed across the landlord's tenancies. Tap a bar for its month and figure; months still to come are lighter. It is **agreed** rent, rebuilt from each tenancy's dates and its history of applied rent changes, not money received, because RentTrace keeps no payment records. A part month counts only the days a tenancy runs. Draft and cancelled tenancies are left out.
- **Back end:** `GET /api/landlord/overview/rent-timeline/?months_back=&months_forward=` (landlords only, no migration), from `overview/services/get_rent_timeline.py`, tested in `overview/tests/test_get_rent_timeline.py`. The tenancy list also accepts `property_id`.
- **Ways to reach tenancies from the landlord side:** the Tenancies shortcut on Home; Your rentals on the Me tab (Tenancies, Portfolio report, Contact requests, Tradespeople); and a Tenancies list on each property's Overview, with a New tenancy row.
