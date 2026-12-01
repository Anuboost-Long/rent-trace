# Mobile tenancy

## Status — 1 December 2026

Tenancy detail has four tabs and the tenant actions the web page has, apart from the ones listed under Not done. Seen in Chrome against the real back end: the tabs, the people and tradespeople, the paper detail sheet with its version history and file icons, and a condition report sheet with its photo preview and question and answer thread. **Not exercised:** answering a rent or bond change, confirming or flagging a paper, uploading a paper or version, sending a housemate request, reporting a condition, replying, withdrawing, asking an admin, correction and removal requests, and accepting an invitation (each changes real data or sends email).

## Goal

A tenant sees every tenancy they are in, and opens one to see: where, how long, rent and bond, who is on it and what the landlord shared about the condition.

## How it works

- **Tenancy tab** (`/tenancy`, tenants only; guests see the log in gate, landlords do not get the tab). Header "Your tenancies". It groups
  current homes separately from earlier tenancies. Each card uses one home-summary surface: place and status, then rent and bond, then
  term progress. Tapping a card
  pushes the detail screen.
- **Tenancy detail** (`/tenancy/[id]`, pushed over the tabs, header "Tenancy") opens on four tabs (`TabSwitcher`, the web app's underline tab bar: text tabs on a thin line, a count badge beside a tab that needs you, and one underline that slides and resizes to the selected tab in about 300 ms). Switch by pressing a tab or swiping horizontally across its content; the underline follows the finger continuously between tab positions before the active panel settles, while vertical swipes keep scrolling the active section. Switching tabs slides the content sideways (about 280 ms): the old tab leaves the way the new one comes from, following the tab order, clipped to the screen, and it respects reduced motion. A waiting rent or bond change always shows above them. It loads the tenancy list itself, so a notification or link opens it directly.
  - **Overview:** Report an issue (active tenancies), your home (unit, type, address, landlord), the agreement (rent, bond, start, end, reference, joined) and the rent and bond history.
  - **People:** current tenants, the housemate requests you made (Withdraw), **Invite a housemate**, and the landlord's **Tradespeople**.
  - **Papers:** each with its first file as a preview (images show a thumbnail, other files a file icon). Tap a paper for its versions and files (tap a file to open or share it). **Upload a paper** (notice, receipt or other, with a file, title, optional date and note), **Add a new version** to a paper you uploaded, **Confirm** or **Flag a problem** when it waits on you, and **Ask an admin to decide** when it was flagged or expired.
  - **Condition:** the landlord's shared notes with **Correct** (ask for a correction), **Conditions you reported** with **Report a condition** (title, detail, date, photos), and **Your requests** (corrections and removals) with **Withdraw**. Tap a report for its photos, the questions and answers, and **Reply**, **Withdraw report**, **Ask an admin to decide** and **Ask to remove**.
- **Invitations waiting for you** show at the top of the Tenancy tab with **Accept invitation**. The tab also lists Current and Earlier tenancies and links to [Mobile contact requests](mobile-contact-requests.md).
- States on the list: skeletons on first load, an error banner with Try again, "No tenancy yet" with a Browse rentals button, pull to refresh.
- Opening a detail also marks that tenancy as the selected one, which Records uses for its Papers list.
- **Admin decision on a paper.** When an admin has decided on a flagged or expired version, the paper's row adds "Admin confirmed it" or "Admin upheld the flag", and the version details show it with the admin's reason. The API sends this as `admin_decision` on a version; that field is added by `fix/web-system-test-defects` and is not on every branch yet, so until it is merged nothing extra shows. Covered by `__tests__/paper-decision.test.ts` (the helper only; not seen on screen).
- Explore shows a card to this tab for a tenant with a tenancy.

## Source locations

- `mobile/app/(tabs)/tenancy.tsx`, `mobile/app/(main)/tenancy/[id].tsx`, `mobile/components/app/tenancy-card.tsx`.
- `mobile/api/services/tenancy/` (`action`, `extra-action`, `extra-jotai`), `mobile/components/app/{term-change-panel,housemates-section,paper-list}.tsx`, `mobile/constants/resources/tenancy-detail-resource.ts`, `mobile/hooks/useAppData.ts`, `mobile/constants/resources/tenancy-resource.ts`, `mobile/@types/tenancy/`.
- Web equivalents: [Tenant tenancies](tenant-tenancies.md), [Tenant area](tenant-area.md).

## Not done

- Tapping an invitation's https link from an email opening the app directly (needs universal links); see [Email links and invitations](mobile-email-links.md). Declining and joining from the link are built.

## Tenancy detail redesign (1 December 2026)

- **Tenant screen:** a gradient hero (no photo is available to tenants) with the status, name, unit and address and the lease progress ("Month 2 of 12 · 40 days left", or "Ongoing since ..."); a strip with rent, bond and how many people live there; Report an issue as the one primary action when the tenancy is current; then the rent or bond change panel when one is waiting; then the same swipeable tabs. The Overview tab now holds a Your home list (address, kind of place, who manages it, start, end, reference) and the rent and bond history. Source: `app/(main)/tenancy/[id].tsx`, `components/common/hero-banner.tsx`.
- **Landlord screen:** see [Mobile landlord](mobile-landlord.md): a photo hero, the same strip, one action that depends on the stage, tab badges, and End and Cancel in a Manage group.
- Both screens run up behind the status bar with a floating back button. Seen in the browser; not on a phone.
