import Sparkline from "@/components/charts/sparkline";
import clsx from "clsx";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import Link from "next/link";

export const CURRENT_WEEKS = 4;

export type Kpi = {
  label: string;
  href: string;
  weekly: number[];
  upIsGood: boolean;
  note: string;
};

const sum = (values: number[]) =>
  values.reduce((total, value) => total + value, 0);

function Delta({
  change,
  upIsGood,
}: Readonly<{ change: number; upIsGood: boolean }>) {
  const Icon =
    change === 0 ? Minus : change > 0 ? ArrowUpRight : ArrowDownRight;
  const good = change === 0 ? null : change > 0 === upIsGood;
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 text-body-sm font-medium tabular-nums",
        good === null && "text-fg-secondary",
        good === true && "text-success",
        good === false && "text-warning",
      )}
    >
      <Icon aria-hidden className="size-4" />
      {change === 0
        ? "No change"
        : `${change > 0 ? "+" : "-"}${Math.abs(change)}`}
    </span>
  );
}

export default function KpiStrip({ items }: Readonly<{ items: Kpi[] }>) {
  return (
    <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-default bg-[var(--rt-border-default)] xl:grid-cols-4">
      {items.map((item) => {
        const now = sum(item.weekly.slice(-CURRENT_WEEKS));
        const before = sum(
          item.weekly.slice(-CURRENT_WEEKS * 2, -CURRENT_WEEKS),
        );
        return (
          <li key={item.label} className="bg-background">
            <Link
              href={item.href}
              className="block h-full p-4 hover:bg-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-border sm:p-5"
            >
              <p className="text-body-sm text-fg-secondary">{item.label}</p>
              <p className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-display leading-none">{now}</span>
                <Delta change={now - before} upIsGood={item.upIsGood} />
              </p>
              <div className="mt-3">
                <Sparkline values={item.weekly} currentCount={CURRENT_WEEKS} />
              </div>
              <p className="mt-2 text-caption font-normal text-fg-secondary">
                {item.note}
              </p>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
