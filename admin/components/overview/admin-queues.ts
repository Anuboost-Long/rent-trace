import { handleGetCorrections } from "@/api/services/corrections/serve-action";
import { handleGetDocumentCases } from "@/api/services/documents/serve-action";
import { handleGetReviewCases } from "@/api/services/evidence/serve-action";
import { handleGetRemovals } from "@/api/services/removals/serve-action";
import { Route } from "@/constants/web-routes";
import { cache } from "react";

export type Queue = {
  key: string;
  label: string;
  href: string;
  count: number;
  oldest: { title: string; context: string; since: string } | null;
};

type Entry = { title: string; context: string; since: string };

const oldestOf = (
  entries: Entry[],
  everythingLoaded: boolean,
): Queue["oldest"] =>
  everythingLoaded && entries.length > 0
    ? entries.reduce((a, b) =>
        Date.parse(a.since) <= Date.parse(b.since) ? a : b,
      )
    : null;

const toQueue = (
  key: string,
  label: string,
  href: string,
  page: { count: number; total_pages: number } | null,
  entries: Entry[],
): Queue | null =>
  page && {
    key,
    label,
    href,
    count: page.count,
    oldest: oldestOf(entries, page.total_pages <= 1),
  };

export const getQueues = cache(async (): Promise<Queue[]> => {
  const [reviews, documents, corrections, removals] = await Promise.all([
    handleGetReviewCases({}),
    handleGetDocumentCases({}),
    handleGetCorrections({}),
    handleGetRemovals({}),
  ]);

  return [
    toQueue(
      "review",
      "Review cases",
      Route.admin.review_cases,
      reviews.data,
      (reviews.data?.results ?? []).flatMap((item) =>
        item.escalated_at
          ? [
              {
                title: item.title,
                context: item.place,
                since: item.escalated_at,
              },
            ]
          : [],
      ),
    ),
    toQueue(
      "documents",
      "Document cases",
      Route.admin.document_cases,
      documents.data,
      (documents.data?.results ?? []).map((item) => ({
        title: `${item.title}, version ${item.version_no}`,
        context: `Raised by ${item.raised_by_name}`,
        since: item.submitted_at,
      })),
    ),
    toQueue(
      "corrections",
      "Corrections",
      Route.admin.corrections,
      corrections.data,
      (corrections.data?.results ?? []).map((item) => ({
        title: item.current_title,
        context: item.place,
        since: item.submitted_at,
      })),
    ),
    toQueue(
      "removals",
      "Removal requests and requests",
      Route.admin.removal_requests,
      removals.data,
      (removals.data?.results ?? []).map((item) => ({
        title: `Request from ${item.requested_by_name}`,
        context: `${item.items.length} ${item.items.length === 1 ? "note" : "notes"}`,
        since: item.submitted_at,
      })),
    ),
  ].filter((queue): queue is Queue => queue !== null);
});

export const waitingTotal = (queues: Queue[]) =>
  queues.reduce((sum, queue) => sum + queue.count, 0);
