"use client";
import clsx from "clsx";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const DAY_MS = 86_400_000;
const SLOW_AFTER_DAYS = 7;

const daysWaiting = (since: string) =>
  Math.max(0, Math.floor((Date.now() - Date.parse(since)) / DAY_MS));

const label = (days: number) =>
  days === 0
    ? "Waiting since today"
    : `Waiting ${days} ${days === 1 ? "day" : "days"}`;

export default function Waiting({ since }: Readonly<{ since: string }>) {
  const days = useSyncExternalStore(
    subscribe,
    () => daysWaiting(since),
    () => null,
  );

  if (days === null) return <span>Waiting</span>;

  return (
    <span
      className={clsx(
        "tabular-nums",
        days > SLOW_AFTER_DAYS
          ? "font-medium text-warning"
          : "text-fg-secondary",
      )}
    >
      {label(days)}
    </span>
  );
}
