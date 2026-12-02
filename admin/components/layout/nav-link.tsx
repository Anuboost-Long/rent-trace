"use client";
import type { NavItem } from "@/constants/navigation";
import useUnreadCount from "@/hooks/useUnreadCount";
import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type SidebarTone = "admin" | "default";

type NavLinkProp = Readonly<{
  item: NavItem;
  tone: SidebarTone;
  onNavigate?: () => void;
}>;

export const isNavItemActive = (item: NavItem, pathname: string) =>
  item.exact
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(`${item.href}/`);

// Polls only for the item that shows the count, so other links cost nothing.
function UnreadBadge({ isAdmin }: Readonly<{ isAdmin: boolean }>) {
  const unread = useUnreadCount();
  if (unread === 0) return null;
  return (
    <>
      <span
        aria-hidden
        className={clsx(
          "ml-auto grid min-w-5 shrink-0 place-items-center rounded-full px-1.5 text-caption tabular-nums group-data-collapsed:hidden",
          isAdmin ? "bg-on-brand text-admin-text" : "bg-brand text-on-brand",
        )}
      >
        {unread > 99 ? "99+" : unread}
      </span>
      <span
        aria-hidden
        className={clsx(
          "absolute top-1.5 right-2.5 hidden size-2 rounded-full group-data-collapsed:block",
          isAdmin ? "bg-on-brand" : "bg-brand",
        )}
      />
      <span className="sr-only">{unread} unread</span>
    </>
  );
}

export default function NavLink({ item, tone, onNavigate }: NavLinkProp) {
  const isActive = isNavItemActive(item, usePathname());
  const isAdmin = tone === "admin";

  return (
    <Link
      href={item.href}
      title={item.label}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      className={clsx(
        "relative flex h-10 items-center rounded-lg text-body-sm",
        "px-3 group-data-collapsed:justify-center group-data-collapsed:px-0",
        "focus-visible:outline-2 focus-visible:outline-offset-2",
        isAdmin
          ? [
              "focus-visible:outline-on-brand",
              isActive
                ? "bg-admin-active font-medium text-on-brand"
                : "text-on-brand/85 hover:bg-admin-active/60",
            ]
          : [
              "focus-visible:outline-brand-border",
              isActive
                ? "bg-brand-subtle font-medium text-admin-text"
                : "text-fg-secondary hover:bg-subtle",
            ],
      )}
    >
      <item.icon aria-hidden className="size-5 shrink-0" />
      <span className="ml-3 truncate group-data-collapsed:sr-only">
        {item.label}
      </span>
      {item.showUnread && <UnreadBadge isAdmin={isAdmin} />}
    </Link>
  );
}
