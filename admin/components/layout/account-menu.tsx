"use client";
import Avatar from "@/components/common/avatar";
import { Route } from "@/constants/web-routes";
import type { Me } from "@/types/auth/models";
import clsx from "clsx";
import { ChevronsUpDown, LogOut, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import type { SidebarTone } from "./nav-link";

type AccountMenuProp = Readonly<{
  user: Me;
  label: string;
  tone: SidebarTone;
  onSignOut: () => void;
}>;

export default function AccountMenu({
  user,
  label,
  tone,
  onSignOut,
}: AccountMenuProp) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent | KeyboardEvent) => {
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

  const isAdmin = tone === "admin";
  const itemClass =
    "flex h-11 w-full items-center gap-2 rounded-lg px-3 text-body-sm hover:bg-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-border";

  return (
    <div ref={rootRef} className="relative min-w-0 flex-1">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={clsx(
          "flex min-h-11 w-full items-center gap-3 rounded-lg p-1.5 text-left group-data-collapsed:justify-center",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-border",
          isAdmin
            ? "hover:bg-admin-active aria-expanded:bg-admin-active"
            : "hover:bg-subtle aria-expanded:bg-subtle",
        )}
      >
        <Avatar
          firstName={user.first_name}
          lastName={user.last_name}
          userId={user.id}
          pictureId={user.picture_id}
        />
        <span className="min-w-0 flex-1 group-data-collapsed:sr-only">
          <span className="block truncate text-body-sm font-medium">
            {user.first_name} {user.last_name}
          </span>
          <span
            className={clsx(
              "block truncate text-caption font-normal",
              isAdmin ? "text-on-brand/75" : "text-fg-tertiary",
            )}
          >
            {label}
          </span>
        </span>
        <ChevronsUpDown
          aria-hidden
          className="size-4 shrink-0 opacity-70 group-data-collapsed:hidden"
        />
      </button>
      {open && (
        <div
          className="absolute bottom-full left-0 z-40 mb-2 w-60 rounded-xl border border-default bg-background p-1 text-fg-primary shadow-medium motion-reduce:animate-none"
          aria-label="Account"
        >
          <p className="truncate px-3 py-2 text-caption text-fg-tertiary">
            {user.email}
          </p>
          {user.mfa_status === "VERIFIED" && (
            <p className="flex items-center gap-1.5 px-3 pb-2 text-caption text-success">
              <ShieldCheck aria-hidden className="size-3.5" />
              MFA verified
            </p>
          )}
          <Link
            href={Route.account}
            onClick={() => setOpen(false)}
            className={itemClass}
          >
            Account settings
          </Link>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onSignOut();
            }}
            className={clsx(itemClass, "text-error hover:bg-error-background")}
          >
            <LogOut aria-hidden className="size-4" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
