"use client";
import Avatar from "@/components/common/avatar";
import { Route } from "@/constants/web-routes";
import type { Me } from "@/types/auth/models";
import clsx from "clsx";
import { ChevronsUpDown, LogOut, Settings } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import type { SidebarTone } from "./nav-link";

type SidebarProfileProp = Readonly<{
  user: Me;
  tone: SidebarTone;
  onSignOut: () => void;
  onNavigate?: () => void;
  collapseToggle?: React.ReactNode;
}>;

export default function SidebarProfile({
  user,
  tone,
  onSignOut,
  onNavigate,
  collapseToggle,
}: SidebarProfileProp) {
  const isAdmin = tone === "admin";
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    const close = (event: PointerEvent | KeyboardEvent) => {
      if (!open) return;
      const outside =
        event instanceof PointerEvent &&
        !rootRef.current?.contains(event.target as Node);
      const escaped = event instanceof KeyboardEvent && event.key === "Escape";
      if (outside || escaped) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const name = `${user.first_name} ${user.last_name}`;

  const menuItemClassName =
    "flex h-10 w-full items-center gap-2 rounded-lg px-3 text-body-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-border";

  return (
    <div
      ref={rootRef}
      className={clsx(
        "relative shrink-0 rounded-xl",
      )}
    >
      {collapseToggle && (
        <div
          className={clsx(
            "absolute -top-9 right-0 z-10 rounded-lg",
            "group-data-collapsed:static group-data-collapsed:flex group-data-collapsed:justify-center group-data-collapsed:bg-transparent group-data-collapsed:pt-1",
            isAdmin ? "bg-admin" : "bg-background",
          )}
        >
          {collapseToggle}
        </div>
      )}
      <div className="relative">
        {open && (
          <div
            id={menuId}
            role="menu"
            className="absolute bottom-full left-0 z-40 mb-1 w-52 min-w-full animate-panel-in overflow-hidden rounded-xl border border-default bg-background p-2 shadow-medium motion-reduce:animate-none"
          >
            <Link
              href={Route.account}
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onNavigate?.();
              }}
              className={clsx(
                menuItemClassName,
                "text-fg-primary hover:bg-subtle",
              )}
            >
              <Settings
                aria-hidden
                className="size-4 shrink-0 text-fg-secondary"
              />
              Account settings
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onSignOut();
              }}
              className={clsx(
                menuItemClassName,
                "text-error hover:bg-error-background",
              )}
            >
              <LogOut aria-hidden className="size-4 shrink-0 text-error" />
              Log out
            </button>
          </div>
        )}
        <button
          type="button"
          aria-expanded={open}
          aria-haspopup="menu"
          aria-controls={open ? menuId : undefined}
          aria-label="Account menu"
          onClick={() => setOpen((wasOpen) => !wasOpen)}
          className={clsx(
            "flex w-full items-center gap-2.5 rounded-xl p-2",
            "group-data-collapsed:justify-center group-data-collapsed:p-1.5",
            "focus-visible:outline-2 focus-visible:outline-offset-2",
            isAdmin
              ? "hover:bg-admin-active/60 focus-visible:outline-on-brand"
              : "hover:bg-subtle focus-visible:outline-brand-border",
          )}
        >
          <Avatar
            firstName={user.first_name}
            lastName={user.last_name}
            userId={user.id}
            pictureId={user.picture_id}
            className={clsx(
              "size-10 text-body-sm group-data-collapsed:size-8",
              isAdmin && "bg-background text-fg-brand",
            )}
          />
          <span className="min-w-0 flex-1 text-left group-data-collapsed:sr-only">
            <span className="block truncate text-body-sm font-medium">
              {name}
            </span>
            <span
              className={clsx(
                "block truncate text-caption font-normal",
                isAdmin ? "text-on-brand/75" : "text-fg-tertiary",
              )}
            >
              {user.email}
            </span>
          </span>
          <ChevronsUpDown
            aria-hidden
            className={clsx(
              "size-4 shrink-0 group-data-collapsed:hidden",
              isAdmin ? "text-on-brand/85" : "text-fg-secondary",
            )}
          />
        </button>
      </div>
    </div>
  );
}
