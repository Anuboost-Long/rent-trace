# Mobile permissions

## Status — 1 December 2026

Built and checked in the browser against a throwaway copy of the database with permissions taken away from the landlord and the tenant roles. Not tested on a phone.

## Goal

The mobile app hides a button when the signed-in person does not hold the permission the server checks for that action, as the web app does with its `Can` component. Before this, the app looked only at whether someone was a landlord or a tenant, so a person whose permission an admin had removed still saw the button and then got "You can't do that".

## How it works

- The server's `GET auth/me` returns a `permissions` list (codes such as `properties.update`). The app saves it with the profile, and loads it right after sign-in and on every refresh.
- `usePermission().can(code)` answers for the signed-in person; `<Can permission={...}>` shows its children only when allowed. Until the list has loaded nothing is hidden, and the server still refuses anything not allowed.
- The codes the app uses are in `constants/permissions.ts`, each matching the permission the endpoint requires.

What each permission hides:

| Permission                                                                             | Hidden when missing                                                                                              |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `properties.create`                                                                    | New property (Home shortcut, Properties header, empty state)                                                     |
| `properties.update`                                                                    | Edit property; add, edit, remove units; occupancy; add photos and documents                                      |
| `properties.publish`                                                                   | Listing status controls                                                                                          |
| `tenancies.create`                                                                     | New tenancy (Tenancies, property screen)                                                                         |
| `tenancies.update`                                                                     | Edit terms, Start, End, Cancel, withdraw a rent proposal                                                         |
| `tenancies.manage_parties`                                                             | Invite a tenant, approve, decline, resend, revoke invitations                                                    |
| `documents.publish`, `conditions.submit_baseline`                                      | Publish a paper; add or edit condition notes                                                                     |
| `reviews.decide`, `reviews.escalate`, `reviews.submit`, `reviews.request_removal`      | Approve, reject, ask for information; ask an admin to decide; corrections; removal requests and withdrawing them |
| `contact_requests.respond`                                                             | Accept, decline, revoke a contact request                                                                        |
| `providers.manage`                                                                     | Add and remove tradespeople                                                                                      |
| `maintenance.report`, `documents.upload`, `documents.confirm`                          | Report an issue; upload a paper; confirm or flag a paper (tenant)                                                |
| `tenancies.invite_housemate`, `tenancies.approve_terms`, `tenancies.accept_invitation` | Invite a housemate; approve or decline a rent change; accept an invitation (tenant)                              |
| `reviews.submit` (tenant)                                                              | Report a condition; correct a note                                                                               |
| `contact_requests.send`                                                                | Request contact on a rental                                                                                      |

Repair actions (acknowledge, start, book, close) were already driven by the list of actions the server returns, so they match the server without a permission check.

## Source locations

- `mobile/constants/permissions.ts`, `mobile/hooks/usePermission.ts`, `mobile/components/common/can.tsx`, `mobile/__tests__/permissions.test.ts`
- `mobile/@types/auth/type.ts` (`permissions`), `mobile/api/services/auth/action.ts` (loads the list after sign-in)

## Not done

- Admin screens are not in the mobile app, so admin permissions are not used.
- The button names in the table are the ones checked in the browser: property, tenancy, tenant report and upload. The rest follow the same pattern but were not each exercised with the permission removed.
