import { handleGetUsers } from "@/api/services/users/serve-action";
import Avatar from "@/components/common/avatar";
import ButtonLink from "@/components/common/button-link";
import Can from "@/components/common/can";
import LoadError from "@/components/common/load-error";
import LocalTime from "@/components/common/local-time";
import DataTable, { type Column } from "@/components/common/table/data-table";
import Pagination from "@/components/common/table/pagination";
import PageHeader from "@/components/layout/page-header";
import { ListSkeleton } from "@/components/layout/page-skeletons";
import { Route } from "@/constants/web-routes";
import type { UserFilters, UserSummary } from "@/types/users/models";
import { Plus } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import AccountStatusBadge from "./account-status-badge";
import UsersFilter from "./users-filter";

export default function UsersPage({ searchParams }: PageProps<"/admin/users">) {
  return (
    <>
      <PageHeader
        title="Accounts"
        description="Everyone who can sign in: tenants, landlords and admins."
      />
      <Suspense fallback={<ListSkeleton />}>
        <UsersList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const first = (value: string | string[] | undefined) =>
  typeof value === "string" ? value : undefined;

const columns: Column<UserSummary>[] = [
  {
    header: "Name",
    cell: (user) => (
      <div className="flex min-w-0 items-center gap-3">
        <Avatar firstName={user.first_name} lastName={user.last_name} />
        <div className="min-w-0">
          <span className="block font-medium">
            {user.first_name} {user.last_name}
          </span>
          <span className="block text-caption font-normal text-fg-secondary">
            {user.email}
          </span>
        </div>
      </div>
    ),
  },
  {
    header: "Role",
    cell: (user) =>
      user.role_names.join(", ") + (user.is_top_level_admin ? " (super)" : ""),
  },
  {
    header: "Status",
    cell: (user) => <AccountStatusBadge status={user.account_status} />,
  },
  {
    header: "Last active",
    cell: (user) =>
      user.last_login_at ? <LocalTime iso={user.last_login_at} /> : "Never",
  },
];

const hrefFor = (params: UserFilters) => {
  const query = new URLSearchParams(
    Object.entries(params).flatMap(([key, value]) =>
      value ? [[key, String(value)]] : [],
    ),
  ).toString();
  return query ? `${Route.admin.users}?${query}` : Route.admin.users;
};

async function UsersList({
  searchParams,
}: Readonly<Pick<PageProps<"/admin/users">, "searchParams">>) {
  const query = await searchParams;
  const filters = {
    q: first(query.q),
    role: first(query.role),
    status: first(query.status),
  };
  const page = Number(first(query.page)) || 1;
  const { data, error } = await handleGetUsers({ ...filters, page });

  return (
    <>
      <div className="mb-6 rounded-xl border border-default bg-background">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-default px-5 py-4">
          <div>
            <h2 className="text-section">Account directory</h2>
            <p className="mt-1 text-body-sm text-fg-secondary">
              {error
                ? "Search and filter accounts"
                : `${data.count.toLocaleString("en-GB")} ${data.count === 1 ? "account" : "accounts"} found`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Can permission="accounts.create">
              <ButtonLink
                href={Route.admin.users_new}
                variant="secondary"
                className="gap-2"
              >
                <Plus aria-hidden className="size-4" />
                Add account
              </ButtonLink>
            </Can>
          </div>
        </div>
        <div className="px-5 py-4">
          <UsersFilter
            key={`${filters.q ?? ""}:${filters.role ?? ""}:${filters.status ?? ""}`}
            {...filters}
          />
        </div>
      </div>
      {error ? (
        <LoadError error={error} />
      ) : (
        <>
          <DataTable
            caption="Accounts"
            columns={columns}
            rows={data.results}
            footer={
              <Pagination
                embedded
                page={data.page}
                totalPages={data.total_pages}
                count={data.count}
                hrefForPage={(target) => hrefFor({ ...filters, page: target })}
              />
            }
            rowKey={(user) => user.id}
            rowHref={(user) => Route.admin.user(user.id)}
            empty={
              <>
                <p className="font-medium">No accounts match these filters</p>
                <Link
                  href={Route.admin.users}
                  className="mt-2 inline-block text-body-sm font-semibold text-fg-brand hover:underline"
                >
                  Clear filters
                </Link>
              </>
            }
          />
        </>
      )}
    </>
  );
}
