import { DashboardSkeleton } from "@/components/layout/page-skeletons";
import AdminOverview from "@/components/overview/admin-overview";
import Greeting from "@/components/overview/greeting";
import OverviewSummary from "@/components/overview/overview-summary";
import { Suspense } from "react";

export default function Page() {
  return (
    <>
      <Greeting>
        <Suspense fallback={<p className="mt-1 h-6" />}>
          <OverviewSummary />
        </Suspense>
      </Greeting>
      <Suspense fallback={<DashboardSkeleton />}>
        <AdminOverview />
      </Suspense>
    </>
  );
}
