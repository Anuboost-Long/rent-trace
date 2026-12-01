import LocalTime from "@/components/common/local-time";
import StatusBadge from "@/components/common/status-badge";
import SurfaceList from "@/components/common/surface-list";
import { Route } from "@/constants/web-routes";
import type { AuditEntry } from "@/types/audit/models";
import Link from "next/link";

// "ADMIN_DEACTIVATED_ACCOUNT" -> "Admin deactivated account"
const actionLabel = (action: string) => {
  const words = action.toLowerCase().replaceAll("_", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
};

const show = (value: unknown) =>
  value === null || value === undefined
    ? "—"
    : typeof value === "object"
      ? JSON.stringify(value)
      : String(value);

function ChangedValues({ entry }: Readonly<{ entry: AuditEntry }>) {
  const keys = [
    ...new Set([
      ...Object.keys(entry.before_values),
      ...Object.keys(entry.after_values),
    ]),
  ];
  if (keys.length === 0) return null;
  return (
    <details className="mt-2 text-body-sm">
      <summary className="cursor-pointer text-fg-secondary">
        Changed values · {keys.length}
      </summary>
      <div className="mt-2 overflow-x-auto">
        <table className="min-w-full text-left">
          <thead className="text-caption text-fg-tertiary">
            <tr>
              <th className="py-1 pr-4 font-medium">Field</th>
              <th className="py-1 pr-4 font-medium">Before</th>
              <th className="py-1 font-medium">After</th>
            </tr>
          </thead>
          <tbody>
            {keys.map((key) => (
              <tr key={key} className="border-t border-default align-top">
                <td className="py-1 pr-4 whitespace-nowrap font-mono">{key}</td>
                <td className="py-1 pr-4 break-all">
                  {show(entry.before_values[key])}
                </td>
                <td className="py-1 break-all">
                  {show(entry.after_values[key])}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

/** Recorded changes to accounts and roles, newest first: who did what, to whom, and why. */
export default function AuditList({
  entries,
}: Readonly<{ entries: AuditEntry[] }>) {
  return (
    <SurfaceList>
      {entries.map((entry) => (
        <li key={entry.id} className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <p className="min-w-0 font-medium">{actionLabel(entry.action)}</p>
            <StatusBadge tone="neutral">
              {entry.source === "ACCOUNT" ? "Account" : "Role"}
            </StatusBadge>
          </div>
          <p className="mt-1 text-body-sm text-fg-secondary">
            <Link
              href={
                entry.source === "ACCOUNT"
                  ? Route.admin.user(entry.target_id)
                  : Route.admin.role(entry.target_detail ?? "")
              }
              className="font-medium text-fg-primary underline-offset-2 hover:underline"
            >
              {entry.target_name}
            </Link>
            {entry.target_detail && entry.source === "ACCOUNT" && (
              <span className="break-all"> · {entry.target_detail}</span>
            )}
          </p>
          <p className="mt-1 text-body-sm text-fg-secondary">
            <span className="whitespace-nowrap">
              <LocalTime iso={entry.at} withTime />
            </span>{" "}
            · by {entry.actor_name?.trim() || "the system"}
          </p>
          <p className="mt-1.5 max-w-[65ch] text-body-sm">
            <span className="text-fg-secondary">Reason: </span>
            {entry.reason}
          </p>
          <ChangedValues entry={entry} />
        </li>
      ))}
    </SurfaceList>
  );
}
