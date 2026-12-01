import LocalTime from "@/components/common/local-time";
import Section from "@/components/common/section";
import SurfaceList from "@/components/common/surface-list";
import type { TenantCondition } from "@/types/conditions/models";
import type { Correction } from "@/types/corrections/models";

import RecordRequest from "./record-request";

type TenantConditionsProp = Readonly<{
  notes: TenantCondition[];
  tenancyId: number;
  corrections: Correction[];
  canAsk: boolean;
}>;

/** Newest request about each record, so a card shows where its latest request stands. */
export const latestByRecord = <T extends { id: number }>(
  requests: T[],
  recordIds: (request: T) => number[],
) => {
  const latest = new Map<number, T>();
  for (const request of [...requests].sort((a, b) => a.id - b.id)) {
    for (const id of recordIds(request)) latest.set(id, request);
  }
  return latest;
};

export default function TenantConditions({
  notes,
  tenancyId,
  corrections,
  canAsk,
}: TenantConditionsProp) {
  const latest = latestByRecord(corrections, (c) => [c.record_id]);
  if (notes.length === 0) return null;

  return (
    <Section
      title="Condition of the unit"
      hint="Notes your landlord chose to share."
    >
      <SurfaceList>
        {notes.map((note) => (
          <li key={note.id} className="p-4">
            <div className="max-w-[65ch]">
              <p className="font-medium">{note.title}</p>
              {note.description && (
                <p className="mt-1 whitespace-pre-line text-fg-secondary">
                  {note.description}
                </p>
              )}
              <p className="mt-1.5 text-body-sm text-fg-tertiary">
                Checked <LocalTime iso={note.observed_at} />
              </p>
              <RecordRequest
                kind="correction"
                tenancyId={tenancyId}
                recordId={note.id}
                recordTitle={note.title}
                currentText={note.description}
                latest={latest.get(note.id)}
                canAsk={canAsk}
              />
            </div>
          </li>
        ))}
      </SurfaceList>
    </Section>
  );
}
