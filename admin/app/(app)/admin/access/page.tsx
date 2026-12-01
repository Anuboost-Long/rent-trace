import Avatar from "@/components/common/avatar";
import LoadError from "@/components/common/load-error";
import LocalTime from "@/components/common/local-time";
import StatusBadge from "@/components/common/status-badge";
import { ListSkeleton } from "@/components/layout/page-skeletons";
import { Route } from "@/constants/web-routes";
import { getMe } from "@/utils/viewer";
import { ArrowUpRight, ShieldCheck, UsersRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { getAdminTeam } from "./admin-team";
import AccessWorkspace from "./workspace";
import RolesPage from "./roles/page";
import PermissionsPage from "./permissions/page";
import GrantsPage from "./grants/page";

export const metadata: Metadata = { title: "Team and permissions · RentTrace" };

export default function TeamPage({ searchParams }: PageProps<"/admin/access">) {
  return (
    <AccessWorkspace
      admins={
        <Suspense fallback={<ListSkeleton />}>
          <Team />
        </Suspense>
      }
      roles={<RolesPage searchParams={searchParams} workspace />}
      permissions={<PermissionsPage searchParams={searchParams} workspace />}
      grants={
        <GrantsPage
          workspace
          params={Promise.resolve({})}
          searchParams={searchParams}
        />
      }
    />
  );
}

async function Team() {
  const [{ data: team, error }, { data: me }] = await Promise.all([
    getAdminTeam(),
    getMe(),
  ]);
  if (error) return <LoadError error={error} />;

  const secured = team.filter(({ user }) => user.has_authenticator).length;

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="team-heading"
        className="overflow-hidden rounded-xl border border-default bg-background"
      >
        <div className="flex flex-wrap items-start justify-between gap-5 border-b border-default p-5 sm:p-6">
          <div className="flex min-w-0 items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-subtle text-fg-brand">
              <UsersRound aria-hidden className="size-5" />
            </span>
            <div>
              <h2 id="team-heading" className="text-section">
                Admin team
              </h2>
              <p className="mt-1 max-w-[55ch] text-body-sm text-fg-secondary">
                Review each admin’s access and two-step verification. Select a
                person to manage their permissions.
              </p>
            </div>
          </div>
          <dl className="grid w-full grid-cols-2 divide-x divide-default border-t border-default pt-4 text-body-sm sm:w-auto sm:shrink-0 sm:border-t-0 sm:pt-0">
            <div className="pr-6 sm:px-6">
              <dt className="text-fg-secondary">Admins</dt>
              <dd className="mt-1 text-heading tabular-nums">{team.length}</dd>
            </div>
            <div className="pl-6">
              <dt className="text-fg-secondary">Authenticator set up</dt>
              <dd className="mt-1 text-heading tabular-nums">
                {secured} / {team.length}
              </dd>
            </div>
          </dl>
        </div>
        {team.length === 0 ? (
          <p className="p-6 text-body-sm text-fg-secondary">No admins yet.</p>
        ) : (
          <ul className="divide-y divide-default">
            {team.map(({ user, access }) => (
              <li key={user.id}>
                <Link
                  href={Route.admin.admin_permissions(user.id)}
                  className="group grid gap-4 p-5 transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-border sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] sm:items-center sm:px-6 motion-reduce:transition-none"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar
                      firstName={user.first_name}
                      lastName={user.last_name}
                      className="size-11"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold">
                        {user.first_name} {user.last_name}
                        {user.id === me?.id && (
                          <span className="ml-2 text-body-sm font-normal text-fg-secondary">
                            You
                          </span>
                        )}
                      </p>
                      <p className="truncate text-body-sm text-fg-secondary">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <div className="min-w-0 sm:border-l sm:border-default sm:pl-5">
                    <p className="text-body-sm font-medium">
                      {user.is_top_level_admin
                        ? "Super admin"
                        : user.role_names.join(", ") || "Admin"}
                    </p>
                    <p className="mt-0.5 text-body-sm text-fg-secondary">
                      {user.is_top_level_admin
                        ? "All permissions"
                        : access
                          ? `${access.effective.length} permissions`
                          : "Permissions unavailable"}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-5 sm:justify-end">
                    <div className="text-body-sm sm:text-right">
                      <StatusBadge
                        tone={user.has_authenticator ? "success" : "warning"}
                      >
                        {user.has_authenticator
                          ? "Authenticator set up"
                          : "Setup pending"}
                      </StatusBadge>
                      <p className="mt-1 text-caption text-fg-secondary">
                        Last active{" "}
                        {user.last_login_at ? (
                          <LocalTime iso={user.last_login_at} />
                        ) : (
                          "never"
                        )}
                      </p>
                    </div>
                    <ArrowUpRight
                      aria-hidden
                      className="size-4 shrink-0 text-fg-tertiary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                    />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <div className="flex items-start gap-3 rounded-xl border border-default bg-subtle p-4 text-body-sm text-fg-secondary">
        <ShieldCheck
          aria-hidden
          className="mt-0.5 size-5 shrink-0 text-fg-brand"
        />
        <p>
          Admin accounts are created by RentTrace operations. You cannot change
          your own permissions, and you can only grant access you already hold.
        </p>
      </div>
    </div>
  );
}
