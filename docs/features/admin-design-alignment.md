# Admin design alignment

## Status — 2 December 2026 (font)

**Per-request API calls are marked dynamic (2 December 2026).** `ApiServiceServer`, `ApiUploadServer` and `handleGetViewer` now call `await connection()` first. Next's instant-navigation check reported a `Date.now()` "Blocking Route" error on `/tenant/tenancies/[id]`, raised from the header's `RoleNav` (it reads the signed-in person). The reading is per request by nature, so it is declared dynamic as Next advises. The production build passes (88 pages). **The overlay itself only appears in the browser, so whether it is gone is not yet confirmed.**

The admin app now uses Google Sans (weights 400, 500, 600 and 700), the same typeface as the mobile app, loaded from files in `admin/app/fonts/` (the same OFL-licensed font files as the mobile app, cut down to Latin characters, about 28 KB each) with `next/font/local` in `admin/app/layout.tsx`, so building needs no network and Next prints no font warning and wired to `--font-sans` in `admin/app/globals.css`. Code and numbers that used the mono font still use Geist Mono. Typecheck and lint pass and the font request resolves; **not yet seen in a browser**, so check line wrapping in narrow table columns and buttons, as Google Sans is slightly wider than Inter.

## Status — 25 November 2026

All eight phases are built, using only APIs that already exist (no back-end changes). Type check,
lint and `npm test` pass. `next build` compiled every route and then stopped at Next.js's
security-version check, which is separate from this work. **Nothing has been seen in a browser
yet**, so every screen below is unverified against Figma.

Phone and iPad widths, 29 November 2026: 31 admin pages loaded at 390px and 768px as an admin (read-only) and checked for sideways page scroll. Two had it and were fixed: the permissions form on an account page and the Bans filter row at iPad width. Seen in a browser, not compared with Figma.

UI consistency pass, 29 November 2026. I compared the running admin app with the Figma exports (A1 to A8):
Overview, Accounts, and Team and permissions already follow the frames, apart from what the API cannot supply
(see Not done) and the "MFA verified" pill in the top bar. The rest of the app had no shared structure, so:

- New shared pieces: `Section` (title, hint, action, one 40px rhythm), `SurfaceList` (one bordered surface with
  dividers) and `EmptyNote` (dashed empty state). The tenancy page sections (Tenants, Invitations, Papers,
  Conditions, Condition notes, Rent and bond history) and the tenant's condition lists now use them.
- The desktop top bar was removed (see [Admin app shell](admin-app-shell.md)); every list page has one header
  row with its title, description and main action. Review cases uses the same filter chips as the other pages.
- `ItemRow` is the one layout for a list row with actions: on a phone the details take the full width and the
  actions sit below as equal 44px buttons; from `sm` up the actions sit on the right. Used by Papers, condition
  reports and notes, Review cases and Document cases. Seen at phone width and desktop in Chrome.
- The last old-style classes (`text-foreground/NN`, `text-red-600`, `text-lg font-semibold`) were moved onto the
  tokens, so none remain in `admin/`.
- Seen in Chrome as an admin on the tenancy page, Review cases, Maintenance and Document cases. Tenant and
  landlord pages use the same components and were not re-viewed.

1. Foundations: Figma design tokens, the Google Sans font and restyled shared components (whole app)
2. Admin shell: navy sidebar, top bar, new menu
3. Sign-in and MFA screens (Figma A1). See [Authentication](authentication.md).
4. Accounts list and detail (A4). See [Admin users](admin-users.md).
5. Team and permissions (A5). See [Access control](access-control.md).
6. Overview (A2, partial). See [Admin overview](admin-overview.md).
7. No access and Session ended (A8)
8. Sweep: status badges in the list tables, and headings on the Figma type scale

## Goal

The admin area of the web app matches the RentTrace Figma file (`iOHqEujF6MB5mDn1J01Q1i`,
"ADMIN SCREENS") wherever the API already gives the data the screen needs. Tenant and landlord
pages keep their layouts but share the new look, since they stay as API test pages.

## How it works

- **Look:** colours, radius, shadow and type come from the Figma variables, defined once as
  `--rt-*` tokens in `admin/app/globals.css` and exposed as Tailwind classes:
  - text colours: `text-fg-primary`, `-secondary`, `-tertiary`, `text-fg-brand`, `text-on-brand`
  - backgrounds: `bg-subtle`, `bg-muted`, `bg-brand`, `bg-brand-subtle`, `bg-admin`, `bg-admin-active`
  - borders: `border-default`, `border-strong`, `border-brand-border`
  - status colours: `text-error` / `-success` / `-warning` / `-attention` / `-neutral`, each with
    `-background`, `-border` and `-accent`
  - type scale: `text-display`, `text-heading`, `text-section`, `text-body`, `text-body-sm`,
    `text-caption`

  The font is Google Sans, the same as the mobile app (changed from Inter on 2 December 2026). The old `text-foreground/70`-style classes were rewritten to these across the
  app.

- **Shared components:**
  - Buttons: `primary` (brand), `secondary` (outlined; `quiet` is the old name for it) and `danger`.
  - Inputs, the data table (card style, optional whole-row link through `rowHref`; use
    `interactive` on a column when it holds buttons or nested links so they stay above the overlay) and the
    confirm dialog (optional required reason through `reasonLabel`).
  - New: `StatusBadge`, `Card`, `Avatar`, `FilterChips`, `SwitchInput`, `OtpInput`, `NoAccess`
    and `LoadError`.
- **Admin menu:** Overview, Accounts (`/admin/users`), Team and permissions (`/admin/access`). The
  admin screens that are not in Figma sit under **Operations**: Properties, Tenancies, Contact
  requests, Tradespeople, Maintenance, Bans, Access tokens and Notifications. Cases, Removal
  requests and Audit log are hidden until their APIs exist.
- **Reasons:** suspending, reactivating, banning and changing an admin's permissions all ask for a
  reason, as Figma does.
- **No access:** an admin page that gets a 403 shows a "You don't have permission to see this"
  panel instead of a bare error line.
- **Session ended:** when a session can't be refreshed, sign in shows "Your session ended".
- **Status badges:** list tables show statuses as coloured badges. The colour for each status is
  in `admin/constants/status-tones.ts`; anything not listed is grey.

## Source locations

- Admin: `admin/app/globals.css`, `admin/app/layout.tsx`, `admin/components/common/`,
  `admin/components/layout/`, `admin/constants/navigation.ts`, `admin/constants/status-tones.ts`,
  `admin/proxy.ts`
- Admin pages: `admin/app/auth/`, `admin/app/(app)/admin/users/`, `admin/app/(app)/admin/access/`,
  `admin/app/(app)/admin/page.tsx`, `admin/components/overview/`

## Not done

Figma shows things the API can't give yet:

- **Accounts list:** no sign-in method, linked tenancy or properties, or banned state per row.
- **Account detail:** no suspension reason or who suspended, no per-account activity, no open items.
- **Sign-in:** locked, wrong sign-in method and suspended all get the same "Email or password is
  incorrect." error, by design, so the separate Figma states are not shown.
- **Overview:** no "Needs you" queue (cases), removal requests or email delivery failures.
- **Not built at all:** Audit log (A7): history is written but no endpoint reads it. Cases (A3) and Removal requests (A6) were built later; see [Reviews](reviews.md).
- **Permission codes** differ from Figma (`reviews.decide` rather than `cases.decide`); the real
  codes are shown.

Other gaps:

- **Dark mode:** Figma has no dark theme, so the app is light only for now.
- **Repeated titles:** list pages that already had a heading (Bans, Properties and others) repeat
  the page title under the top bar. Those headings are shared with tenant pages, which have no top
  bar, so they were kept.
- **Last active** shows a date, not "Today" or "3 days ago" as in Figma.
