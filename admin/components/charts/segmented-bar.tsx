import clsx from "clsx";

export type Part = { key: string; label: string; value: number };

const RAMP = [
  { fill: "#1f4f94", text: "#ffffff" },
  { fill: "#3d68a5", text: "#ffffff" },
  { fill: "#5f80b2", text: "#10151f" },
  { fill: "#8199bd", text: "#10151f" },
  { fill: "#9fb1ca", text: "#10151f" },
];
const MIN_SHARE_TO_PRINT = 0.14;

type SegmentedBarProp = Readonly<{ name: string; parts: Part[] }>;

export default function SegmentedBar({ name, parts }: SegmentedBarProp) {
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const summary = parts.map((part) => `${part.label} ${part.value}`).join(", ");

  return (
    <div>
      {total > 0 ? (
        <div
          role="img"
          aria-label={`${name}: ${summary}`}
          className="flex h-7 gap-0.5"
        >
          {parts.map((part, index) => {
            const share = part.value / total;
            if (part.value === 0) return null;
            const { fill, text } = RAMP[index % RAMP.length];
            return (
              <div
                key={part.key}
                title={`${part.label}: ${part.value} (${Math.round(share * 100)}%)`}
                style={{
                  flexGrow: part.value,
                  backgroundColor: fill,
                  color: text,
                }}
                className="flex items-center rounded px-2 text-caption font-semibold tabular-nums"
              >
                {share >= MIN_SHARE_TO_PRINT && `${Math.round(share * 100)}%`}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="h-7 text-body-sm text-fg-secondary">Nothing yet.</p>
      )}
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-body-sm">
        {parts.map((part, index) => (
          <li key={part.key} className="flex items-center gap-2">
            <span
              aria-hidden
              className={clsx("size-2.5 shrink-0 rounded-sm")}
              style={{ backgroundColor: RAMP[index % RAMP.length].fill }}
            />
            <span className="min-w-0 flex-1 truncate text-fg-secondary">
              {part.label}
            </span>
            <span className="font-medium tabular-nums">{part.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
