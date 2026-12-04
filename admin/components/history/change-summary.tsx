import { fieldLabel, valueText } from "@/constants/history";
import type { ChangeEntry } from "@/types/history/models";

export default function ChangeSummary({
  entry,
}: Readonly<{ entry: ChangeEntry }>) {
  const fields = Object.keys(entry.after_values);

  return (
    <div className="max-w-[48ch]">
      {fields.length > 0 && (
        <ul className="space-y-0.5">
          {fields.map((field) => (
            <li key={field} className="break-words">
              <span className="text-fg-secondary">{fieldLabel(field)}:</span>{" "}
              {valueText(entry.before_values[field])} →{" "}
              {valueText(entry.after_values[field])}
            </li>
          ))}
        </ul>
      )}
      {entry.reason && (
        <p className="mt-1 text-caption text-fg-tertiary">{entry.reason}</p>
      )}
    </div>
  );
}
