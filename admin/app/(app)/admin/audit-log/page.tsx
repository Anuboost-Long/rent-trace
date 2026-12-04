import { handleGetChangeHistory } from "@/api/services/history/serve-action";
import FilterChips from "@/components/common/filter-chips";
import LoadError from "@/components/common/load-error";
import LocalTime from "@/components/common/local-time";
import DataTable, { type Column } from "@/components/common/table/data-table";
import Pagination from "@/components/common/table/pagination";
import ChangeSummary from "@/components/history/change-summary";
import PageHeader from "@/components/layout/page-header";
import { ListSkeleton } from "@/components/layout/page-skeletons";
import {
  actionLabel,
  HistoryEntityLabel,
  HistoryFilters,
} from "@/constants/history";
import { Route } from "@/constants/web-routes";
import type { ChangeEntry } from "@/types/history/models";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Audit log · RentTrace" };

export default function Page({
  searchParams,
}: Readonly<PageProps<"/admin/audit-log">>) {
  return (
    <>
      <PageHeader
        title="Audit log"
        description="Who changed properties, tenancies, condition notes and papers, and when. Entries are never edited or removed."
      />
      <Suspense fallback={<ListSkeleton />}>
        <ChangeList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const first = (value: string | string[] | undefined) =>
  typeof value === "string" ? value : undefined;

const columns: Column<ChangeEntry>[] = [
  {
    header: "When",
    className: "whitespace-nowrap",
    cell: (entry) => <LocalTime iso={entry.created_at} withTime />,
  },
  {
    header: "Who",
    cell: (entry) => (
      <>
        {entry.actor_name ?? "The system"}
        {entry.on_behalf_of_name && (
          <p className="text-caption text-fg-tertiary">
            for {entry.on_behalf_of_name}
          </p>
        )}
      </>
    ),
  },
  {
    header: "What",
    cell: (entry) => (
      <>
        <p className="font-medium">{entry.entity_label}</p>
        <p className="text-caption text-fg-tertiary">
          {HistoryEntityLabel[entry.entity]} · {actionLabel(entry.action)}
        </p>
      </>
    ),
  },
  { header: "Change", cell: (entry) => <ChangeSummary entry={entry} /> },
];

async function ChangeList({
  searchParams,
}: Readonly<Pick<PageProps<"/admin/audit-log">, "searchParams">>) {
  const query = await searchParams;
  const entity = first(query.entity);
  const page = Number(first(query.page)) || 1;
  const { data, error } = await handleGetChangeHistory({ entity, page });
  if (error) return <LoadError error={error} />;

  const hrefFor = (target: { entity?: string; page?: number }) => {
    const params = new URLSearchParams(
      Object.entries(target).flatMap(([key, value]) =>
        value ? [[key, String(value)]] : [],
      ),
    );
    return `${Route.admin.audit_log}?${params}`;
  };

  return (
    <div className="space-y-4">
      <FilterChips
        label="Filter the audit log"
        chips={HistoryFilters.map((filter) => ({
          label: filter.label,
          href: hrefFor({ entity: filter.entity }),
          active: filter.entity === entity,
        }))}
      />
      <DataTable
        caption="Audit log"
        columns={columns}
        rows={data.results}
        rowKey={(entry) => entry.id}
        empty={
          <>
            <p className="font-medium">Nothing recorded yet</p>
            <p className="mt-1 text-body-sm text-fg-secondary">
              Edits to properties, tenancies, condition notes and papers show up
              here.
            </p>
          </>
        }
      />
      <Pagination
        page={data.page}
        totalPages={data.total_pages}
        count={data.count}
        hrefForPage={(target) => hrefFor({ entity, page: target })}
      />
    </div>
  );
}
