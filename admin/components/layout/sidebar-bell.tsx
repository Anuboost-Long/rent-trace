"use client";
import useUnreadCount from "@/hooks/useUnreadCount";
import clsx from "clsx";
import { Bell } from "lucide-react";
import Link from "next/link";

import type { SidebarTone } from "./nav-link";

type SidebarBellProp = Readonly<{
  href: string;
  tone: SidebarTone;
  className?: string;
}>;

export default function SidebarBell({
  href,
  tone,
  className,
}: SidebarBellProp) {
  const unread = useUnreadCount();
  const isAdmin = tone === "admin";
  const label =
    unread > 0 ? `Notifications, ${unread} unread` : "Notifications";

  return (
    <Link
      href={href}
      title="Notifications"
      aria-label={label}
      className={clsx(
        "relative flex size-9 shrink-0 items-center justify-center rounded-lg",
        "focus-visible:outline-2 focus-visible:outline-offset-2",
        isAdmin
          ? "text-on-brand/85 hover:bg-admin-active/60 focus-visible:outline-on-brand"
          : "text-fg-secondary hover:bg-subtle focus-visible:outline-brand-border",
        className,
      )}
    >
      <Bell aria-hidden className="size-5" />
      {unread > 0 && (
        <span
          aria-hidden
          className={clsx(
            "absolute top-1.5 right-1.5 size-2 rounded-full ring-2",
            isAdmin ? "bg-on-brand ring-admin" : "bg-brand ring-background",
          )}
        />
      )}
    </Link>
  );
}
