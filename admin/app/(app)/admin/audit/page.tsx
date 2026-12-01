import { handleGetAuditLog } from "@/api/services/audit/serve-action";
import AuditList from "@/components/audit/audit-list";
import LoadError from "@/components/common/load-error";
import Pagination from "@/components/common/table/pagination";
import { ListSkeleton } from "@/components/layout/page-skeletons";
import { Route } from "@/constants/web-routes";
import type { AuditSource } from "@/types/audit/models";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import AuditFilter from "./audit-filter";

export const metadata: Metadata = { title: "Audit log · RentTrace" };

export default function AuditPage({ searchParams }: PageProps<"/admin/audit">) {
  return (
    <>
      <div className="mb-6">
        <h1 className="text-heading">Audit log</h1>
        <p className="mt-1 text-fg-secondary">
          Every change to accounts and roles, with who made it, when and why.
        </p>
      </div>
      <Suspense fallback={<ListSkeleton />}>
        <AuditEntries searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const first = (value: string | string[] | undefined) =>
  typeof value === "string" ? value : undefined;

const SOURCES: AuditSource[] = ["ACCOUNT", "ROLE"];

async function AuditEntries({
  searchParams,
}: Readonly<Pick<PageProps<"/admin/audit">, "searchParams">>) {
  const query = await searchParams;
  const source = SOURCES.find((value) => value === first(query.source));
  const filters = { q: first(query.q), source };
  const page = Number(first(query.page)) || 1;
  const { data, error } = await handleGetAuditLog({ ...filters, page });

  const hrefForPage = (target: number) => {
    const params = new URLSearchParams(
      Object.entries({ ...filters, page: target }).flatMap(([key, value]) =>
        value ? [[key, String(value)]] : [],
      ),
    );
    return `${Route.admin.audit}?${params}`;
  };

  return (
    <>
      <AuditFilter {...filters} />
      {error ? (
        <LoadError error={error} />
      ) : data.results.length === 0 ? (
        <div className="rounded-xl border border-dashed border-strong p-8">
          <p className="font-medium">No changes match these filters</p>
          <Link
            href={Route.admin.audit}
            className="mt-2 inline-block text-sm underline"
          >
            Clear filters
          </Link>
        </div>
      ) : (
        <>
          <AuditList entries={data.results} />
          <Pagination
            page={data.page}
            totalPages={data.total_pages}
            count={data.count}
            hrefForPage={hrefForPage}
          />
        </>
      )}
    </>
  );
}
