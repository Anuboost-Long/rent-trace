"use client";
import Avatar from "@/components/common/avatar";
import LogOutDialog from "@/components/common/modal/log-out-dialog";
import clsx from "clsx";
import { ChevronDown, LogOut, Settings, UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type AccountMenuProp = Readonly<{
  firstName: string;
  lastName: string;
  userId: number;
  pictureId: number | null;
  email: string;
  roleLabel: string;
  homeHref: string;
  homeLabel: string;
  accountHref: string;
}>;

const itemClassName =
  "flex h-10 w-full items-center gap-2 rounded-lg px-3 text-body-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-border";
const linkClassName = clsx(itemClassName, "text-fg-primary hover:bg-subtle");
const iconClassName = "size-4 shrink-0 text-fg-secondary";

export default function AccountMenu({
  firstName,
  lastName,
  userId,
  pictureId,
  email,
  roleLabel,
  homeHref,
  homeLabel,
  accountHref,
}: AccountMenuProp) {
  const name = `${firstName} ${lastName}`.trim();
  const menuRef = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();
  // Inside their own area the tabs already lead everywhere, so the way back is only
  // offered from the public pages (where the header's role link is hidden on phones).
  const inHomeArea =
    pathname === homeHref || pathname.startsWith(`${homeHref}/`);
  const [logOutOpen, setLogOutOpen] = useState(false);
  const closeMenu = () => {
    if (menuRef.current) menuRef.current.open = false;
  };

  useEffect(() => {
    const close = (event: PointerEvent | KeyboardEvent) => {
      const menu = menuRef.current;
      if (!menu?.open) return;
      const outside =
        event instanceof PointerEvent && !menu.contains(event.target as Node);
      const escaped = event instanceof KeyboardEvent && event.key === "Escape";
      if (outside || escaped) menu.open = false;
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  return (
    <>
      <details ref={menuRef} className="group relative">
        <summary className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-lg border border-default pr-2 pl-1.5 hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-border">
          <span
            aria-hidden
            className="flex size-7 items-center justify-center overflow-hidden rounded-md bg-brand text-sm font-semibold text-on-brand"
          >
            {pictureId ? (
              <Image
                src={`/profile-pictures/${userId}?v=${pictureId}`}
                alt=""
                width={56}
                height={56}
                unoptimized
                className="size-full object-cover"
              />
            ) : (
              name.charAt(0).toUpperCase()
            )}
          </span>
          <span className="hidden max-w-32 truncate text-sm font-medium sm:inline">
            {name}
          </span>
          <ChevronDown
            aria-hidden
            className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none"
          />
          <span className="sr-only">Account menu</span>
        </summary>
        <div className="absolute right-0 z-40 mt-2 w-72 max-w-[calc(100vw-2rem)] animate-panel-in rounded-xl border border-default bg-background p-2 shadow-medium motion-reduce:animate-none">
          <div className="flex items-center gap-3 rounded-lg bg-subtle p-3">
            <Avatar
              firstName={firstName}
              lastName={lastName}
              userId={userId}
              pictureId={pictureId}
              className="size-10 text-body-sm"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="min-w-0 truncate text-body-sm font-semibold text-fg-primary">
                  {name}
                </p>
                <span className="shrink-0 rounded-full bg-brand-subtle px-2 py-0.5 text-caption whitespace-nowrap text-fg-brand">
                  {roleLabel}
                </span>
              </div>
              <p className="truncate text-caption font-normal text-fg-secondary">
                {email}
              </p>
            </div>
          </div>
          <div className="mt-2 flex flex-col">
            {!inHomeArea && (
              <Link
                href={homeHref}
                onClick={closeMenu}
                className={linkClassName}
              >
                <UserRound aria-hidden className={iconClassName} />
                {homeLabel}
              </Link>
            )}
            <Link
              href={accountHref}
              onClick={closeMenu}
              className={linkClassName}
            >
              <Settings aria-hidden className={iconClassName} />
              Account settings
            </Link>
            <button
              type="button"
              onClick={() => {
                closeMenu();
                setLogOutOpen(true);
              }}
              className={clsx(
                itemClassName,
                "text-error hover:bg-error-background",
              )}
            >
              <LogOut aria-hidden className="size-4 shrink-0 text-error" />
              Log out
            </button>
          </div>
        </div>
      </details>
      <LogOutDialog open={logOutOpen} onClose={() => setLogOutOpen(false)} />
    </>
  );
}
