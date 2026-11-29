import { handleGetRoles } from "@/api/services/access/serve-action";
import ButtonLink from "@/components/common/button-link";
import Can from "@/components/common/can";
import LoadError from "@/components/common/load-error";
import StatusBadge from "@/components/common/status-badge";
import DataTable, { type Column } from "@/components/common/table/data-table";
import { ListSkeleton } from "@/components/layout/page-skeletons";
import { Route } from "@/constants/web-routes";
import type { RoleItem } from "@/types/access/models";
import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Roles · RentTrace" };

export default function RolesPage() {
  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-section">Roles</h2>
          <p className="mt-1 max-w-[60ch] text-body-sm text-fg-secondary">Define reusable access for people across RentTrace.</p>
        </div>
        <Can permission="access.manage">
          <ButtonLink href={Route.admin.role_new} className="gap-2">
            <Plus aria-hidden className="size-4" />
            New role
          </ButtonLink>
        </Can>
      </div>
      <Suspense fallback={<ListSkeleton />}>
        <Roles />
      </Suspense>
    </>
  );
}

async function Roles() {
  const { data: roles, error } = await handleGetRoles();
  if (error) {
    return <LoadError error={error} />;
  }
  const nameOf = (code: string | null) =>
    roles.find((role) => role.code === code)?.name ?? "—";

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
    { header: "Inherits from", cell: (role) => nameOf(role.parent) },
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
      rows={roles}
      rowKey={(role) => role.code}
      rowHref={(role) => Route.admin.role(role.code)}
      empty={<p className="font-medium">No roles yet</p>}
    />
  );
}
