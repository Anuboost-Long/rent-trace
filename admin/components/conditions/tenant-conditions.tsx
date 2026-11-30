import ItemRow from "@/components/common/item-row";
import LocalTime from "@/components/common/local-time";
import Section from "@/components/common/section";
import SurfaceList from "@/components/common/surface-list";
import AskAdminButtons from "@/components/requests/ask-admin-buttons";
import type { TenantCondition } from "@/types/conditions/models";

type TenantConditionsProp = Readonly<{
  notes: TenantCondition[];
  tenancyId: number;
  canAsk: boolean;
  waitingIds: number[];
}>;

export default function TenantConditions({
  notes,
  tenancyId,
  canAsk,
  waitingIds,
}: TenantConditionsProp) {
  if (notes.length === 0) return null;

  return (
    <Section
      title="Condition of the unit"
      hint="Notes your landlord chose to share."
    >
      <SurfaceList>
        {notes.map((note) => (
          <li key={note.id} className="p-4">
            <ItemRow
              actions={
                canAsk && (
                  <AskAdminButtons
                    recordId={note.id}
                    title={note.title}
                    description={note.description}
                    tenancyId={tenancyId}
                    canCorrect
                    canRemove={false}
                    waiting={waitingIds.includes(note.id)}
                  />
                )
              }
            >
              <p className="font-medium">{note.title}</p>
              {note.description && (
                <p className="mt-1 whitespace-pre-line text-fg-secondary">
                  {note.description}
                </p>
              )}
              <p className="mt-1.5 text-body-sm text-fg-tertiary">
                Checked <LocalTime iso={note.observed_at} />
              </p>
            </ItemRow>
          </li>
        ))}
      </SurfaceList>
    </Section>
  );
}
