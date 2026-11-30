import Section from "@/components/common/section";
import SurfaceList from "@/components/common/surface-list";
import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import type { Queue } from "./admin-queues";
import Waiting from "./waiting";

export default function QueueList({ queues }: Readonly<{ queues: Queue[] }>) {
  return (
    <Section
      title="Needs you"
      hint="Decisions that landlords and tenants asked an admin to make."
      flush
      action={
        <p className="flex items-baseline gap-2">
          <span className="text-[3rem] leading-none font-bold tracking-tight">
            {queues.reduce((sum, queue) => sum + queue.count, 0)}
          </span>
          <span className="text-body-sm text-fg-secondary">waiting</span>
        </p>
      }
    >
      <SurfaceList>
        {queues.map((queue) => (
          <li key={queue.key}>
            <Link
              href={queue.href}
              className={clsx(
                "group grid grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-4 p-4",
                "hover:bg-subtle",
                "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-border",
              )}
            >
              <span
                className={clsx(
                  "grid size-12 place-items-center rounded-lg text-section font-semibold tabular-nums",
                  queue.count > 0
                    ? "bg-brand text-on-brand"
                    : "bg-muted text-fg-tertiary",
                )}
              >
                {queue.count}
              </span>
              <span className="min-w-0">
                <span className="block font-medium">{queue.label}</span>
                <span className="block truncate text-body-sm text-fg-secondary">
                  {queue.oldest
                    ? `${queue.oldest.title} · ${queue.oldest.context}`
                    : queue.count === 0
                      ? "Nothing waiting"
                      : "Open the queue to see them"}
                </span>
                {queue.oldest && (
                  <span className="mt-0.5 block text-body-sm sm:hidden">
                    <Waiting since={queue.oldest.since} />
                  </span>
                )}
              </span>
              <span className="flex items-center gap-4 text-body-sm">
                {queue.oldest && (
                  <span className="max-sm:hidden">
                    <Waiting since={queue.oldest.since} />
                  </span>
                )}
                <ArrowRight
                  aria-hidden
                  className="size-4 text-fg-tertiary transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                />
              </span>
            </Link>
          </li>
        ))}
      </SurfaceList>
    </Section>
  );
}
