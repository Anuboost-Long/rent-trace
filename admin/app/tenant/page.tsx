import { HomePanelSkeleton } from "@/components/layout/page-skeletons";
import MyInvitations from "@/components/tenancies/my-invitations";
import TenantHome from "@/components/tenancies/tenant-home";
import { getViewer } from "@/utils/viewer";
import { Suspense } from "react";

export default function Page() {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <Suspense
        fallback={<h1 className="mb-6 text-display sm:mb-8">Welcome back</h1>}
      >
        <Greeting />
      </Suspense>
      <Suspense>
        <MyInvitations />
      </Suspense>
      <Suspense fallback={<HomePanelSkeleton />}>
        <TenantHome />
      </Suspense>
    </div>
  );
}

async function Greeting() {
  const user = await getViewer();
  return (
    <h1 className="mb-6 text-display wrap-anywhere sm:mb-8">
      Welcome back{user ? `, ${user.first_name}` : ""}
    </h1>
  );
}
