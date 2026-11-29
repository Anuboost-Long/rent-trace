import LocalTime from "@/components/common/local-time";
import Section from "@/components/common/section";
import SurfaceList from "@/components/common/surface-list";
import type { TenantCondition } from "@/types/conditions/models";

export default function TenantConditions({
  notes,
}: Readonly<{ notes: TenantCondition[] }>) {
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
            </div>
          </li>
        ))}
      </SurfaceList>
    </Section>
  );
}
