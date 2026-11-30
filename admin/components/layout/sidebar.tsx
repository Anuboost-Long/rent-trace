"use client";
import BrandLogo from "@/components/common/brand-logo";
import NotificationBell from "@/components/notifications/notification-bell";
import { audienceFor } from "@/constants/audience";
import { groupNavItems, type NavItem } from "@/constants/navigation";
import { NotificationsRoute } from "@/constants/notifications";
import type { Me } from "@/types/auth/models";
import clsx from "clsx";
import { memo } from "react";

import AccountMenu from "./account-menu";
import NavLink, { type SidebarTone } from "./nav-link";

type SidebarProp = Readonly<{
  label: string;
  tone: SidebarTone;
  user: Me;
  items: NavItem[];
  onNavigate?: () => void;
  onSignOut: () => void;
  headerAction?: React.ReactNode;
  profileAction?: React.ReactNode;
}>;

function SidebarContent({
  label,
  tone,
  user,
  items,
  onNavigate,
  onSignOut,
  headerAction,
  profileAction,
}: SidebarProp) {
  const isAdmin = tone === "admin";
  const audience = audienceFor(user);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-6 p-4 group-data-collapsed:p-3">
      <div className="flex shrink-0 items-center gap-2 overflow-hidden whitespace-nowrap group-data-collapsed:justify-center">
        <BrandLogo
          variant="emblem"
          tone={isAdmin ? "white" : "blue"}
          alt=""
          className="size-8 shrink-0"
        />
        <p className="min-w-0 truncate text-section group-data-collapsed:sr-only">
          RentTrace
        </p>
        <span
          className={clsx(
            "rounded px-1.5 py-0.5 text-caption uppercase",
            headerAction ? "hidden" : "group-data-collapsed:hidden",
            isAdmin
              ? "bg-admin-active text-on-brand"
              : "bg-brand-subtle text-admin-text",
          )}
        >
          {label}
        </span>
        <div className="ml-auto flex shrink-0 items-center gap-1 group-data-collapsed:hidden">
          {audience && audience !== "admin" && (
            <NotificationBell
              href={NotificationsRoute[audience]}
              audience={audience}
              placement="below-start"
            />
          )}
          {headerAction}
        </div>
      </div>
      <nav
        aria-label={`${label} navigation`}
        className="scrollbar-hidden min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        <ul className="flex flex-col gap-4">
          {groupNavItems(items).map(([group, groupItems]) => (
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
      <div className="flex shrink-0 items-center gap-1 group-data-collapsed:flex-col">
        <AccountMenu
          user={user}
          label={label}
          tone={tone}
          onSignOut={onSignOut}
        />
        {profileAction}
      </div>
    </div>
  );
}

const Sidebar = memo(SidebarContent);
export default Sidebar;
