import { handleGetPermissionHolders } from "@/api/services/access/serve-action";
import ButtonLink from "@/components/common/button-link";
import LocalTime from "@/components/common/local-time";
import Breadcrumbs from "@/components/layout/breadcrumbs";
import { DetailSkeleton } from "@/components/layout/page-skeletons";
import { Route } from "@/constants/web-routes";
import { UserPlus } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import RevokeGrantButton from "../../revoke-grant-button";
import PermissionForm from "../permission-form";

export default function PermissionDetailPage({
  params,
}: PageProps<"/admin/access/permissions/[code]">) {
  return (
    <>
      <Suspense fallback={<DetailSkeleton />}>
        <PermissionDetail params={params} />
      </Suspense>
    </>
  );
}

async function PermissionDetail({
  params,
}: Readonly<Pick<PageProps<"/admin/access/permissions/[code]">, "params">>) {
  const { code } = await params;
  const { data, error } = await handleGetPermissionHolders(code);
  if (error?.status === 404) notFound();
  if (error) {
    return (
      <p role="alert" className="mt-4 text-error">
        {error.message}
      </p>
    );
  }

  return (
    <>
      <Breadcrumbs
        trail={[
          { label: "Team and permissions", href: Route.admin.access },
          { label: "Permissions", href: Route.admin.permissions_tab },
          { label: data.permission.name },
        ]}
      />
      <h1 className="mt-4 mb-6 text-heading">{data.permission.name}</h1>
      <PermissionForm permission={data.permission} />

      <section className="mt-10">
        <h2 className="text-section">Who has it</h2>
        <div className="mt-3 divide-y divide-default rounded-xl border border-default">
          <div className="p-4">
            <h3 className="mb-2 text-sm font-medium">Through roles</h3>
            {data.roles.length === 0 ? (
              <p className="text-sm text-fg-secondary">No role gives it yet.</p>
            ) : (
              <>
                <ul className="divide-y divide-default overflow-hidden rounded-lg border border-default">
                  {data.roles.map((role) => (
                    <li key={role.code}>
                      <Link
                        href={Route.admin.role(role.code)}
                        className="flex min-h-11 items-center justify-between gap-3 px-3 py-2 text-body-sm hover:bg-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-border"
                      >
                        <span className="font-medium">{role.name}</span>
                        <span className="text-fg-secondary">
                          {role.inherited ? "Inherited" : "Direct"}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-sm text-fg-secondary">
                  {data.people_through_roles}{" "}
                  {data.people_through_roles === 1
                    ? "person has"
                    : "people have"}{" "}
                  it through these roles.
                </p>
              </>
            )}
          </div>
          <div className="p-4">
            <div className="mb-2 flex items-center justify-between gap-4">
              <h3 className="text-sm font-medium">Individual grants</h3>
              <ButtonLink
                href={`${Route.admin.grant_new}?permission=${data.permission.code}`}
                variant="quiet"
                size="sm"
                className="gap-2"
              >
                <UserPlus aria-hidden className="size-4" />
                Grant to someone
              </ButtonLink>
            </div>
            {data.grants.length === 0 ? (
              <p className="text-sm text-fg-secondary">No individual grants.</p>
            ) : (
              <ul className="divide-y divide-default">
                {data.grants.map((grant) => {
                  const name = `${grant.user.first_name} ${grant.user.last_name}`;
                  return (
                    <li
                      key={grant.user.id}
                      className="flex items-start justify-between gap-4 py-2"
                    >
                      <div className="text-sm">
                        <Link
                          href={Route.admin.user(grant.user.id)}
                          className="font-medium underline-offset-2 hover:underline"
                        >
                          {name}
                        </Link>
                        <p className="text-fg-secondary">
                          {grant.reason} · <LocalTime iso={grant.created_at} />
                        </p>
                      </div>
                      <RevokeGrantButton
                        userId={grant.user.id}
                        personName={name}
                        permissionCode={data.permission.code}
                        permissionName={data.permission.name}
                      />
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
