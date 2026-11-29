import LocalTime from "@/components/common/local-time";
import Section from "@/components/common/section";
import SurfaceList from "@/components/common/surface-list";
import { TermChangeStatusLabel } from "@/constants/tenancies";
import type { TermChange } from "@/types/tenancies/models";
import { changedRows } from "@/utils/terms";

export default function TermHistory({
  changes,
}: Readonly<{ changes: TermChange[] }>) {
  const rows = changes.filter(
    (change) => changedRows(change.before, change.after).length > 0,
  );
  if (rows.length === 0) return null;

  return (
    <Section title="Rent and bond history">
      <SurfaceList>
        {rows.map((change) => (
          <li key={change.id} className="p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-body-sm text-fg-tertiary">
                <LocalTime iso={change.decided_at ?? change.created_at} />
                {change.proposed_by && ` by ${change.proposed_by}`}
              </p>
              <p className="text-body-sm text-fg-tertiary">
                {TermChangeStatusLabel[change.status]}
              </p>
            </div>
            {changedRows(change.before, change.after).map((row) => (
              <p key={row.label} className="mt-1">
                <span className="text-fg-tertiary">{row.label} </span>
                {row.before}
                <span className="text-fg-tertiary"> to </span>
                <span className="font-medium">{row.after}</span>
              </p>
            ))}
          </li>
        ))}
      </SurfaceList>
    </Section>
  );
}
