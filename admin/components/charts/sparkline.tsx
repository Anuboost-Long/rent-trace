type SparklineProp = Readonly<{
  values: number[];
  currentCount: number;
}>;

const WIDTH = 120;
const HEIGHT = 32;
const PAD = 5;

export default function Sparkline({ values, currentCount }: SparklineProp) {
  if (values.length < 2) return null;

  const low = Math.min(...values);
  const span = Math.max(...values) - low;
  const point = (value: number, index: number) => {
    const x = PAD + (index * (WIDTH - PAD * 2)) / (values.length - 1);
    const y =
      span === 0
        ? HEIGHT / 2
        : HEIGHT - PAD - ((value - low) / span) * (HEIGHT - PAD * 2);
    return [x, y] as const;
  };
  const path = (from: number) =>
    values
      .slice(from)
      .map((value, index) => point(value, from + index))
      .map(
        ([x, y], index) =>
          `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`,
      )
      .join(" ");
  const currentFrom = Math.max(0, values.length - currentCount - 1);
  const [endX, endY] = point(values.at(-1) ?? 0, values.length - 1);

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="h-8 w-28 overflow-visible"
    >
      <path
        d={path(0)}
        fill="none"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-strong"
      />
      <path
        d={path(currentFrom)}
        fill="none"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-brand"
      />
      <circle
        cx={endX}
        cy={endY}
        r={4}
        strokeWidth={2}
        className="fill-brand stroke-background"
      />
    </svg>
  );
}
