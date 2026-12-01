import SiteFooter from "@/components/site/site-footer";
import SiteHeader from "@/components/site/site-header";
import { isMemberOf } from "@/constants/navigation";
import { Route } from "@/constants/web-routes";
import { getMe } from "@/utils/viewer";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import ContentSkeleton from "./content-skeleton";
import TenantNav from "./tenant-nav";
import UserProvider from "./user-provider";
import { SESSION_ENDED_URL } from "@/constants/security";
import ServiceUnavailable from "@/components/layout/service-unavailable";

const contentClassName = "mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6";

export default function TenantLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <SiteHeader />
      <TenantNav />
      <Suspense
        fallback={
          <div className={contentClassName}>
            <ContentSkeleton />
          </div>
        }
      >
        <TenantArea>{children}</TenantArea>
      </Suspense>
      <SiteFooter />
    </>
  );
}

async function TenantArea({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { data: user, error } = await getMe();
  if (error) return <ServiceUnavailable message={error.message} />;
  if (!user) redirect(SESSION_ENDED_URL);
  if (!isMemberOf("tenant", user)) redirect(Route.home);
  if (user.mfa_status === "ENROL" || user.mfa_status === "VERIFY") {
    redirect(Route.auth.mfa);
  }

  return (
    <UserProvider user={user}>
      <main className={contentClassName}>{children}</main>
    </UserProvider>
  );
}
