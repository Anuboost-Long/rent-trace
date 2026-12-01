"use client";
import { UserAtom } from "@/api/services/auth/jotai";
import LogOutDialog from "@/components/common/modal/log-out-dialog";
import {
  Navigation,
  SIDEBAR_COOKIE,
  type Audience,
} from "@/constants/navigation";
import type { Me } from "@/types/auth/models";
import clsx from "clsx";
import { createStore, Provider } from "jotai";
import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import Navbar from "./navbar";
import PageTransition from "./page-transition";
import Sidebar from "./sidebar";
import SidebarToggle from "./sidebar-toggle";

type AppShellProp = Readonly<{
  home: Audience;
  user: Me;
  sidebarCollapsed: boolean;
  children: React.ReactNode;
}>;

const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;

export default function AppShell({
  home,
  user,
  sidebarCollapsed,
  children,
}: AppShellProp) {
  const [store] = useState(() => {
    const created = createStore();
    created.set(UserAtom, user);
    return created;
  });
  useEffect(() => {
    store.set(UserAtom, user);
  }, [store, user]);
  const [collapsed, setCollapsed] = useState(sidebarCollapsed);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const menuRef = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const section = pathname.split("/")[1];
  const audience =
    section === "admin" || section === "landlord" ? section : home;
  const tone = audience === "admin" ? "admin" : "default";
  const { label } = Navigation[audience];
  const items = Navigation[audience].items.filter(
    (item) => !item.permission || user.permissions.includes(item.permission),
  );
  const closeMenu = useCallback(() => menuRef.current?.close(), []);
  const openSignOut = useCallback(() => {
    menuRef.current?.close();
    setSignOutOpen(true);
  }, []);
  const closeSignOut = useCallback(() => setSignOutOpen(false), []);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) closeMenu();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [closeMenu]);

  const toggleSidebar = () => {
    const next = !collapsed;
    setCollapsed(next);
    document.cookie = `${SIDEBAR_COOKIE}=${next ? 1 : 0}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
  };

  return (
    <Provider store={store}>
      <div className="flex min-h-screen">
        <aside
          id="sidebar"
          data-collapsed={collapsed || undefined}
          className={clsx(
            "group relative z-20 hidden shrink-0 overflow-visible lg:flex lg:flex-col",
            "sticky top-0 h-screen",
            "w-60 data-collapsed:w-16",
            "transition-[width] duration-150 motion-reduce:transition-none",
            tone === "admin"
              ? "bg-admin text-on-brand"
              : "border-r border-default bg-background",
          )}
        >
          <Sidebar
            label={label}
            tone={tone}
            user={user}
            items={items}
            onSignOut={openSignOut}
            collapseToggle={
              <SidebarToggle
                collapsed={collapsed}
                tone={tone}
                onToggle={toggleSidebar}
              />
            }
          />
        </aside>
        <dialog
          id="app-navigation"
          aria-label={`${label} navigation`}
          ref={menuRef}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeMenu();
          }}
          className={clsx(
            "m-0 hidden h-dvh max-h-dvh w-64 max-w-full flex-col overflow-hidden p-0 open:flex",
            tone === "admin"
              ? "bg-admin text-on-brand"
              : "border-r border-default bg-background text-foreground",
            "-translate-x-full open:translate-x-0 starting:open:-translate-x-full",
            "backdrop:bg-black/0 open:backdrop:bg-black/40 starting:open:backdrop:bg-black/0",
            "transition-[translate,display,overlay] transition-discrete duration-200 backdrop:transition-[background-color,display,overlay] backdrop:transition-discrete backdrop:duration-200",
            "motion-reduce:transition-none motion-reduce:backdrop:transition-none",
          )}
        >
          <Sidebar
            label={label}
            tone={tone}
            user={user}
            items={items}
            onNavigate={closeMenu}
            onSignOut={openSignOut}
            headerAction={
              <button
                type="button"
                title="Close menu"
                aria-label="Close menu"
                onClick={closeMenu}
                className={clsx(
                  "flex size-8 shrink-0 items-center justify-center rounded-lg",
                  "focus-visible:outline-2 focus-visible:outline-offset-2",
                  tone === "admin"
                    ? "text-on-brand/85 hover:bg-admin-active/60 focus-visible:outline-on-brand"
                    : "text-fg-secondary hover:bg-subtle focus-visible:outline-brand-border",
                )}
              >
                <X aria-hidden className="size-4" />
              </button>
            }
          />
        </dialog>
        <div className="flex min-w-0 flex-1 flex-col">
          <Navbar onOpenMenu={() => menuRef.current?.showModal()} />
          <main className="flex-1 bg-subtle px-4 py-5 sm:px-6 lg:p-8">
            <PageTransition>{children}</PageTransition>
          </main>
        </div>
      </div>
      <LogOutDialog open={signOutOpen} onClose={closeSignOut} />
    </Provider>
  );
}
