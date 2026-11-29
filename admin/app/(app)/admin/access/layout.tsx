import PageHeader from "@/components/layout/page-header";

import AccessTabs from "./access-tabs";

export default function AccessLayout({
  children,
}: LayoutProps<"/admin/access">) {
  return (
    <>
      <PageHeader title="Team and permissions" />
      <AccessTabs />
      {children}
    </>
  );
}
