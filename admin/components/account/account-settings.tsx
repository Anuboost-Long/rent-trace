import Card from "@/components/common/card";
import LoadError from "@/components/common/load-error";
import LocalTime from "@/components/common/local-time";
import PageHeader from "@/components/layout/page-header";
import { FormSkeleton } from "@/components/layout/page-skeletons";
import { getMe } from "@/utils/viewer";
import type { ReactNode } from "react";
import { Suspense } from "react";

import ProfileSection from "./profile-section";
import SecuritySection from "./security-section";

// The account settings page body. The same content renders inside the sidebar shell
// (`/account`, landlords and admins) and the tenant layout (`/tenant/account`).
export default function AccountSettings() {
  return (
    <div className="w-full max-w-2xl">
      <PageHeader
        title="Account"
        description="Your details and how you sign in."
      />
      <Suspense fallback={<FormSkeleton />}>
        <Account />
      </Suspense>
    </div>
  );
}

async function Account() {
  const { data: user, error } = await getMe();
  if (error) return <LoadError error={error} />;

  const details: [string, ReactNode][] = [
    ["Email", user.email],
    ["Role", user.role_names.join(", ") || "None yet"],
    [
      "Sign-in method",
      user.auth_method === "GOOGLE" ? "Google" : "Email and password",
    ],
    [
      "Email verified",
      <LocalTime key="Email verified" iso={user.email_verified_at} />,
    ],
    ["Member since", <LocalTime key="Member since" iso={user.created_at} />],
    ["Last sign-in", <LocalTime key="Last sign-in" iso={user.last_login_at} />],
  ];

  return (
    <div className="flex flex-col gap-6">
      <ProfileSection user={user} />
      <Card title="Account details">
        <dl className="-my-3 divide-y divide-default">
          {details.map(([label, value]) => (
            <div
              key={label}
              className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr] sm:gap-4"
            >
              <dt className="text-body-sm text-fg-secondary">{label}</dt>
              <dd className="min-w-0 break-words">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <SecuritySection user={user} />
    </div>
  );
}
