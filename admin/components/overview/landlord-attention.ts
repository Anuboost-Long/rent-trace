import { handleGetOverview } from "@/api/services/overview/serve-action";
import { Route } from "@/constants/web-routes";
import { cache } from "react";

export type AttentionItem = {
  key: string;
  label: string;
  hint: string;
  href: string;
  count: number;
};

const OPEN_ISSUE_STATUSES = [
  "REPORTED",
  "ACKNOWLEDGED",
  "IN_PROGRESS",
] as const;

// One request per render, shared by the greeting line and the page body.
export const getLandlordFigures = cache(() => handleGetOverview("landlord"));

export const attentionItems = (
  data: NonNullable<Awaited<ReturnType<typeof getLandlordFigures>>["data"]>,
): AttentionItem[] => {
  const { maintenance, contact_requests, tenancies } = data;
  return [
    ...(maintenance
      ? [
          {
            key: "issues",
            label: "Open maintenance issues",
            hint: "Reported, acknowledged or in progress",
            href: Route.landlord.maintenance,
            count: OPEN_ISSUE_STATUSES.reduce(
              (sum, status) => sum + maintenance.by_status[status],
              0,
            ),
          },
        ]
      : []),
    ...(contact_requests !== null
      ? [
          {
            key: "requests",
            label: "Contact requests to answer",
            hint: "People asking about your listings",
            href: Route.landlord.requests,
            count: contact_requests,
          },
        ]
      : []),
    ...(tenancies
      ? [
          {
            key: "invitations",
            label: "Invitations waiting",
            hint: `${tenancies.expired_invitations} expired unanswered`,
            href: Route.landlord.tenancies,
            count: tenancies.pending_invitations,
          },
          {
            key: "ending",
            label: "Tenancies ending soon",
            hint: "Within the next 60 days",
            href: Route.landlord.tenancies,
            count: tenancies.ending_soon,
          },
        ]
      : []),
  ];
};
