import PageHeader from "@/components/layout/page-header";

import AccessTabs from "./access-tabs";

export default function AccessLayout({
  children,
}: LayoutProps<"/admin/access">) {
  return (
    <>
      <PageHeader
        title="Team and permissions"
        description="Manage your admin team and control what each person can access."
      />
      <AccessTabs />
      {children}
    </>
  );
}
