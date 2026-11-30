"use client";
import clsx from "clsx";
import { useEffect, useRef, useState } from "react";

export type TrendSeries = { key: string; label: string; values: number[] };

type TrendChartProp = Readonly<{
  weeks: string[];
  series: TrendSeries[];
}>;

const DEFAULT_WIDTH = 720;
const HEIGHT = 240;
const LEFT = 34;
const TOP = 10;
const BOTTOM = 28;
const MAX_BAR = 24;
const RADIUS = 4;

const weekFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const weekLabel = (iso: string) => weekFormat.format(new Date(iso));

const niceStep = (rough: number) => {
  const power = 10 ** Math.floor(Math.log10(Math.max(rough, 1)));
  const ratio = rough / power;
  return power * (ratio <= 1 ? 1 : ratio <= 2 ? 2 : ratio <= 5 ? 5 : 10);
};

const roundedTop = (x: number, y: number, width: number, base: number) => {
  const r = Math.min(RADIUS, base - y, width / 2);
  return `M${x},${base} V${y + r} Q${x},${y} ${x + r},${y} H${x + width - r} Q${x + width},${y} ${x + width},${y + r} V${base} Z`;
};

export default function TrendChart({ weeks, series }: TrendChartProp) {
  const [key, setKey] = useState(series[0]?.key);
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const measure = () =>
      setWidth(Math.max(280, Math.round(element.clientWidth)));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const [hovered, setHovered] = useState<number | null>(null);
  const active = series.find((item) => item.key === key) ?? series[0];
  if (!active) return null;

  const step = niceStep(Math.max(...active.values, 1) / 3);
  const ticks = [0, 1, 2, 3].map((n) => n * step);
  const top = ticks[3];
  const base = HEIGHT - BOTTOM;
  const plotWidth = width - LEFT - 6;
  const band = plotWidth / weeks.length;
  const barWidth = Math.min(MAX_BAR, band * 0.6);
  const labelEvery = width < 480 ? 3 : weeks.length > 8 ? 2 : 1;
  const yOf = (value: number) => base - (value / top) * (base - TOP);
  const last = weeks.length - 1;

  return (
    <div>
      <div
        role="group"
        aria-label="Metric"
        className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap"
      >
        {series.map((item) => (
          <button
            key={item.key}
            type="button"
            aria-pressed={item.key === active.key}
            onClick={() => setKey(item.key)}
            className={clsx(
              "h-9 rounded-lg px-3 text-body-sm font-medium",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-border",
              item.key === active.key
                ? "bg-brand-subtle text-fg-brand"
                : "text-fg-secondary hover:bg-subtle",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div ref={frame} className="relative mt-4">
        <svg
          viewBox={`0 0 ${width} ${HEIGHT}`}
          role="group"
          aria-label={`${active.label} per week, last ${weeks.length} weeks`}
          className="block h-auto w-full"
          onPointerLeave={() => setHovered(null)}
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={LEFT}
                x2={width - 6}
                y1={yOf(tick)}
                y2={yOf(tick)}
                strokeWidth={1}
                className="stroke-default"
              />
              <text
                x={LEFT - 8}
                y={yOf(tick) + 4}
                textAnchor="end"
                className="fill-fg-tertiary text-[11px]"
              >
                {tick}
              </text>
            </g>
          ))}
          {weeks.map((week, index) => {
            const value = active.values[index];
            const x = LEFT + band * index + (band - barWidth) / 2;
            const dimmed = hovered !== null && hovered !== index;
            return (
              <g
                key={week}
                tabIndex={0}
                role="img"
                aria-label={`Week of ${weekLabel(week)}: ${value}${index === last ? " so far" : ""}`}
                onPointerEnter={() => setHovered(index)}
                onFocus={() => setHovered(index)}
                onBlur={() => setHovered(null)}
                className="outline-none [&:focus-visible_rect.focus]:stroke-brand"
              >
                <rect
                  x={LEFT + band * index}
                  y={TOP}
                  width={band}
                  height={base - TOP}
                  fill="transparent"
                  className="focus"
                  strokeWidth={0}
                />
                {value > 0 && (
                  <path
                    d={roundedTop(x, yOf(value), barWidth, base)}
                    className="fill-brand"
                    opacity={dimmed ? 0.45 : index === last ? 0.6 : 1}
                  />
                )}
                {(last - index) % labelEvery === 0 && (
                  <text
                    x={LEFT + band * index + band / 2}
                    y={HEIGHT - 8}
                    textAnchor="middle"
                    className="fill-fg-tertiary text-[11px]"
                  >
                    {weekLabel(week)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        {hovered !== null && (
          <div
            role="presentation"
            style={{
              left: `${((LEFT + band * (hovered + 0.5)) / width) * 100}%`,
              top: `${(yOf(active.values[hovered]) / HEIGHT) * 100}%`,
            }}
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+10px)] rounded-lg border border-default bg-background px-3 py-2 whitespace-nowrap shadow-medium"
          >
            <p className="text-body font-semibold tabular-nums">
              {active.values[hovered]}
            </p>
            <p className="flex items-center gap-2 text-caption font-normal text-fg-secondary">
              <span aria-hidden className="h-0.5 w-3 rounded bg-brand" />
              {active.label}
            </p>
            <p className="text-caption font-normal text-fg-tertiary">
              Week of {weekLabel(weeks[hovered])}
              {hovered === last && ", so far"}
            </p>
          </div>
        )}
      </div>

      <details className="mt-4 text-body-sm">
        <summary className="inline-flex min-h-9 cursor-pointer items-center text-fg-secondary">
          View as table
        </summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-caption text-fg-tertiary">
                <th scope="col" className="py-1.5 pr-4 font-normal">
                  Week of
                </th>
                {series.map((item) => (
                  <th
                    key={item.key}
                    scope="col"
                    className="py-1.5 pr-4 text-right font-normal"
                  >
                    {item.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-default">
              {[...weeks.keys()].reverse().map((index) => (
                <tr key={weeks[index]}>
                  <th
                    scope="row"
                    className="py-1.5 pr-4 font-normal text-fg-secondary"
                  >
                    {weekLabel(weeks[index])}
                  </th>
                  {series.map((item) => (
                    <td
                      key={item.key}
                      className="py-1.5 pr-4 text-right tabular-nums"
                    >
                      {item.values[index]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
