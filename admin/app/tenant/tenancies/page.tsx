import PageHeader from "@/components/layout/page-header";
import { CardsSkeleton } from "@/components/layout/page-skeletons";
import MyInvitations from "@/components/tenancies/my-invitations";
import MyTenancies from "@/components/tenancies/my-tenancies";
import { Suspense } from "react";

export default function Page() {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <PageHeader title="Tenancies" />
      <Suspense>
        <MyInvitations />
      </Suspense>
      <Suspense fallback={<CardsSkeleton />}>
        <MyTenancies showHistory />
      </Suspense>
    </div>
  );
}
