import { handleGetPermissions } from "@/api/services/access/serve-action";
import ButtonLink from "@/components/common/button-link";
import Can from "@/components/common/can";
import LoadError from "@/components/common/load-error";
import StatusBadge from "@/components/common/status-badge";
import DataTable, { type Column } from "@/components/common/table/data-table";
import { ListSkeleton } from "@/components/layout/page-skeletons";
import { Route } from "@/constants/web-routes";
import type { PermissionItem } from "@/types/access/models";
import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Permissions · RentTrace" };

export default function PermissionsPage() {
  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-section">Permissions</h2>
          <p className="mt-1 max-w-[60ch] text-body-sm text-fg-secondary">Explore the individual actions people can be allowed to perform.</p>
        </div>
        <Can permission="access.manage">
          <ButtonLink href={Route.admin.permission_new} className="gap-2">
            <Plus aria-hidden className="size-4" />
            New permission
          </ButtonLink>
        </Can>
      </div>
      <Suspense fallback={<ListSkeleton />}>
        <Permissions />
      </Suspense>
    </>
  );
}

const columns: Column<PermissionItem>[] = [
  {
    header: "Permission",
    cell: (permission) => (
      <>
        <span className="font-semibold">{permission.name}</span>
        <p className="font-mono text-xs text-fg-tertiary">{permission.code}</p>
      </>
    ),
  },
  { header: "Area", cell: (permission) => <span className="capitalize">{permission.module}</span> },
  {
    header: "Available to",
    cell: (permission) => (permission.is_admin_only ? "Admins only" : "Anyone"),
  },
  {
    header: "Roles",
    cell: (permission) => permission.roles.join(", ") || "—",
  },
  {
    header: "Status",
    cell: (permission) =>
      permission.is_active ? (
        <StatusBadge tone="success">Active</StatusBadge>
      ) : (
        <StatusBadge tone="neutral">Inactive</StatusBadge>
      ),
  },
];

async function Permissions() {
  const { data, error } = await handleGetPermissions();
  if (error) {
    return <LoadError error={error} />;
  }
  return (
    <DataTable
      caption="Permissions"
      columns={columns}
      rows={data}
      rowKey={(permission) => permission.code}
      rowHref={(permission) => Route.admin.permission(permission.code)}
      empty={<p className="font-medium">No permissions yet</p>}
    />
  );
}
