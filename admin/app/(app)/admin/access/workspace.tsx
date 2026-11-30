"use client";

import clsx from "clsx";
import { useSearchParams } from "next/navigation";
import { useId, useLayoutEffect, useRef, useState } from "react";

const tabs = ["admins", "roles", "permissions", "grants"] as const;
type Tab = (typeof tabs)[number];

export default function AccessWorkspace({
  admins,
  roles,
  permissions,
  grants,
}: Readonly<Record<Tab, React.ReactNode>>) {
  const params = useSearchParams();
  const requested = params.get("tab");
  const [active, setActive] = useState<Tab>(
    tabs.find((tab) => tab === requested) ?? "admins",
  );
  const id = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const [direction, setDirection] = useState<"left" | "right">("right");
  const [indicator, setIndicator] = useState<{
    left: number;
    width: number;
  } | null>(null);
  const panels = { admins, roles, permissions, grants };
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const selected = list.querySelector<HTMLElement>(
        "[aria-selected='true']",
      );
      setIndicator(
        selected
          ? { left: selected.offsetLeft, width: selected.offsetWidth }
          : null,
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [active]);

  const select = (tab: Tab) => {
    if (tab !== active)
      setDirection(tabs.indexOf(tab) > tabs.indexOf(active) ? "right" : "left");
    setActive(tab);
    const url = new URL(window.location.href);
    if (tab === "admins") url.searchParams.delete("tab");
    else url.searchParams.set("tab", tab);
    window.history.replaceState(window.history.state, "", url);
  };

  return (
    <div>
      <div
        ref={listRef}
        role="tablist"
        aria-label="Team and permissions sections"
        className="relative mb-6 flex gap-1 overflow-x-auto border-b border-default"
      >
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            id={`${id}-${tab}`}
            aria-selected={active === tab}
            tabIndex={active === tab ? 0 : -1}
            aria-controls={`${id}-${tab}-panel`}
            onClick={() => select(tab)}
            onKeyDown={(event) => {
              const index = tabs.indexOf(tab);
              const next =
                event.key === "ArrowRight"
                  ? (index + 1) % tabs.length
                  : event.key === "ArrowLeft"
                    ? (index + tabs.length - 1) % tabs.length
                    : event.key === "Home"
                      ? 0
                      : event.key === "End"
                        ? tabs.length - 1
                        : -1;
              if (next < 0) return;
              event.preventDefault();
              select(tabs[next]);
              document.getElementById(`${id}-${tabs[next]}`)?.focus();
            }}
            className={clsx(
              "min-h-12 whitespace-nowrap px-3 text-body-sm capitalize transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-border",
              active === tab
                ? "font-semibold text-fg-brand"
                : "text-fg-secondary hover:text-fg-primary",
            )}
          >
            {tab}
          </button>
        ))}
        {indicator && (
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-0 left-0 h-0.5 bg-brand-border transition-[translate,width] duration-300 ease-out motion-reduce:transition-none"
            style={{ width: indicator.width, translate: `${indicator.left}px` }}
          />
        )}
      </div>
      {tabs.map((tab) => (
        <section
          key={tab}
          role="tabpanel"
          id={`${id}-${tab}-panel`}
          aria-labelledby={`${id}-${tab}`}
          hidden={active !== tab}
          className={
            active === tab
              ? direction === "right"
                ? "slide-from-right"
                : "slide-from-left"
              : undefined
          }
        >
          {panels[tab]}
        </section>
      ))}
    </div>
  );
}
