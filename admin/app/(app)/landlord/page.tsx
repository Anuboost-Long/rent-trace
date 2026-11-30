import { DashboardSkeleton } from "@/components/layout/page-skeletons";
import Greeting from "@/components/overview/greeting";
import LandlordOverview from "@/components/overview/landlord-overview";
import LandlordSummary from "@/components/overview/landlord-summary";
import { Suspense } from "react";

export default function Page() {
  return (
    <>
      <Greeting>
        <Suspense fallback={<p className="mt-1 h-6" />}>
          <LandlordSummary />
        </Suspense>
      </Greeting>
      <Suspense fallback={<DashboardSkeleton />}>
        <LandlordOverview />
      </Suspense>
    </>
  );
}
