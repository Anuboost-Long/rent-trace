import { handleGetRolePage } from "@/api/services/access/serve-action";
import ButtonLink from "@/components/common/button-link";
import Can from "@/components/common/can";
import LoadError from "@/components/common/load-error";
import StatusBadge from "@/components/common/status-badge";
import DataTable, { type Column } from "@/components/common/table/data-table";
import Pagination from "@/components/common/table/pagination";
import { ListSkeleton } from "@/components/layout/page-skeletons";
import { Route } from "@/constants/web-routes";
import type { RoleItem } from "@/types/access/models";
import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Roles · RentTrace" };

export default function RolesPage({
  searchParams,
  workspace = false,
}: Readonly<{
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
  workspace?: boolean;
}> = {}) {
  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-section">Roles</h2>
          <p className="mt-1 max-w-[60ch] text-body-sm text-fg-secondary">
            Define reusable access for people across RentTrace.
          </p>
        </div>
        <Can permission="access.manage">
          <ButtonLink href={Route.admin.role_new} className="gap-2">
            <Plus aria-hidden className="size-4" />
            New role
          </ButtonLink>
        </Can>
      </div>
      <Suspense fallback={<ListSkeleton />}>
        <Roles searchParams={searchParams} workspace={workspace} />
      </Suspense>
    </>
  );
}

async function Roles({
  searchParams,
  workspace,
}: Readonly<{
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
  workspace: boolean;
}>) {
  const query = await searchParams;
  const rawPage = query?.roles_page;
  const page = Number(Array.isArray(rawPage) ? rawPage[0] : rawPage) || 1;
  const { data, error } = await handleGetRolePage(page);
  if (error) {
    return <LoadError error={error} />;
  }

  const columns: Column<RoleItem>[] = [
    {
      header: "Role",
      cell: (role) => (
        <>
          <span className="font-semibold">{role.name}</span>
          {role.is_system && (
            <span className="ml-2 text-xs text-fg-tertiary">Built in</span>
          )}
        </>
      ),
    },
    {
      header: "Type",
      cell: (role) => (role.kind === "ADMIN" ? "Admin" : "Tenant or landlord"),
    },
    { header: "Inherits from", cell: (role) => role.parent_name ?? "—" },
    {
      header: "Permissions",
      cell: (role) =>
        role.permissions.length + role.inherited_permissions.length,
    },
    { header: "People", cell: (role) => role.holder_count },
    {
      header: "Status",
      cell: (role) =>
        role.is_active ? (
          <StatusBadge tone="success">Active</StatusBadge>
        ) : (
          <StatusBadge tone="neutral">Inactive</StatusBadge>
        ),
    },
  ];

  return (
    <DataTable
      caption="Roles"
      columns={columns}
      rows={data.results}
      footer={
        <Pagination
          embedded
          page={data.page}
          totalPages={data.total_pages}
          count={data.count}
          hrefForPage={(target) =>
            `${workspace ? Route.admin.access : Route.admin.roles}?${workspace ? "tab=roles&" : ""}roles_page=${target}`
          }
        />
      }
      rowKey={(role) => role.code}
      rowHref={(role) => Route.admin.role(role.code)}
      empty={<p className="font-medium">No roles yet</p>}
    />
  );
}
