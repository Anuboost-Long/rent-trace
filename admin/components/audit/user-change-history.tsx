import { handleGetAuditLog } from "@/api/services/audit/serve-action";
import Card from "@/components/common/card";
import { Route } from "@/constants/web-routes";
import Link from "next/link";

import AuditList from "./audit-list";

const SHOWN = 5;

/** The latest recorded changes to one person's account, for their admin page. */
export default async function UserChangeHistory({
  userId,
}: Readonly<{ userId: number }>) {
  const { data } = await handleGetAuditLog({
    user_id: userId,
    page_size: SHOWN,
  });
  if (!data) return null;

  return (
    <Card
      title="Change history"
      description="Changes admins made to this account, newest first."
    >
      {data.results.length === 0 ? (
        <p className="text-body-sm text-fg-secondary">
          No changes recorded yet.
        </p>
      ) : (
        <AuditList entries={data.results} />
      )}
      {data.count > SHOWN && (
        <Link
          href={`${Route.admin.audit}?q=${encodeURIComponent(data.results[0]?.target_detail ?? "")}`}
          className="mt-3 inline-block text-sm underline"
        >
          See all {data.count} changes in the audit log
        </Link>
      )}
    </Card>
  );
}
