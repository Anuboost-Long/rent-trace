"use client";
import BrandLogo from "@/components/common/brand-logo";
import { groupNavItems, type NavItem } from "@/constants/navigation";
import type { Me } from "@/types/auth/models";
import clsx from "clsx";
import { memo } from "react";

import NavLink, { type SidebarTone } from "./nav-link";
import SidebarBell from "./sidebar-bell";
import SidebarProfile from "./sidebar-profile";

type SidebarProp = Readonly<{
  label: string;
  tone: SidebarTone;
  user: Me;
  items: NavItem[];
  onNavigate?: () => void;
  onSignOut: () => void;
  headerAction?: React.ReactNode;
  collapseToggle?: React.ReactNode;
}>;

function SidebarContent({
  label,
  tone,
  user,
  items,
  onNavigate,
  onSignOut,
  headerAction,
  collapseToggle,
}: SidebarProp) {
  const isAdmin = tone === "admin";
  const scrolling = items.filter((item) => !item.pinned);
  const pinned = items.filter((item) => item.pinned);
  const notifications = items.find((item) => item.showUnread);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-2 p-4 group-data-collapsed:p-3">
      <div className="flex shrink-0 items-center gap-2 whitespace-nowrap group-data-collapsed:flex-col group-data-collapsed:justify-center">
        <BrandLogo
          variant="emblem"
          tone={isAdmin ? "white" : "blue"}
          alt=""
          className="size-8 shrink-0"
        />
        <div className="min-w-0 group-data-collapsed:sr-only">
          <p className="truncate text-section leading-tight">RentTrace</p>
          <p
            className={clsx(
              "truncate text-caption tracking-wide uppercase",
              isAdmin ? "text-on-brand/70" : "text-fg-tertiary",
            )}
          >
            {label}
          </p>
        </div>
        {headerAction && (
          <div className="ml-auto flex shrink-0 items-center gap-1 group-data-collapsed:hidden">
            {headerAction}
          </div>
        )}
        {!headerAction && notifications && (
          <SidebarBell
            href={notifications.href}
            tone={tone}
            className="ml-auto group-data-collapsed:ml-0"
          />
        )}
      </div>
      <nav
        aria-label={`${label} navigation`}
        className="scrollbar-hidden min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        <ul className="flex flex-col gap-4">
          {groupNavItems(scrolling).map(([group, groupItems]) => (
            <li
              key={group}
              className={
                group
                  ? clsx(
                      "border-t pt-3 group-data-collapsed:pt-4",
                      isAdmin ? "border-on-brand/20" : "border-default",
                    )
                  : undefined
              }
            >
              {group && (
                <p
                  className={clsx(
                    "mb-1 px-3 text-caption group-data-collapsed:sr-only",
                    isAdmin ? "text-on-brand/70" : "text-fg-tertiary",
                  )}
                >
                  {group}
                </p>
              )}
              <ul className="flex flex-col gap-1">
                {groupItems.map((item) => (
                  <li key={item.href}>
                    <NavLink item={item} tone={tone} onNavigate={onNavigate} />
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </nav>
      {pinned.length > 0 && (
        <ul
          className={clsx(
            "flex shrink-0 flex-col gap-1 border-t pt-3 -mt-2",
            isAdmin ? "border-on-brand/20" : "border-default",
          )}
        >
          {pinned.map((item) => (
            <li key={item.href}>
              <NavLink item={item} tone={tone} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>
      )}
      <SidebarProfile
        user={user}
        tone={tone}
        onSignOut={onSignOut}
        onNavigate={onNavigate}
        collapseToggle={collapseToggle}
      />
    </div>
  );
}

const Sidebar = memo(SidebarContent);
export default Sidebar;
