"use client";
import TabBar from "@/components/common/tab-bar";
import { Route } from "@/constants/web-routes";
import { usePathname } from "next/navigation";

const TABS = [
  { label: "Admins", href: Route.admin.access, exact: true },
  { label: "Roles", href: `${Route.admin.access}?tab=roles`, match: Route.admin.roles },
  { label: "Permissions", href: `${Route.admin.access}?tab=permissions`, match: Route.admin.permissions },
  { label: "Grants", href: `${Route.admin.access}?tab=grants`, match: Route.admin.grants },
];

const isActive = (tab: (typeof TABS)[number], pathname: string) =>
  tab.exact
    ? pathname === tab.href || pathname.startsWith(`${tab.href}/admins`)
    : pathname.startsWith(("match" in tab && tab.match) || tab.href);

export default function AccessTabs() {
  const pathname = usePathname();
  if (pathname === Route.admin.access) return null;

  return (
    <TabBar
      label="Team and permissions sections"
      tabs={TABS.map((tab) => ({
        label: tab.label,
        href: tab.href,
        active: isActive(tab, pathname),
      }))}
      className="mb-6 border-b border-default"
    />
  );
}
