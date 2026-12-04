import { handleGetMyCorrections } from "@/api/services/corrections/serve-action";
import { handleGetUnitDocuments } from "@/api/services/documents/serve-action";
import {
  handleGetAdminEvidence,
  handleGetUnitEvidence,
} from "@/api/services/evidence/serve-action";
import { handleGetMyRemovals } from "@/api/services/removals/serve-action";
import { handleGetTenancy } from "@/api/services/tenancies/serve-action";
import ButtonLink from "@/components/common/button-link";
import Can from "@/components/common/can";
import EmptyNote from "@/components/common/empty-note";
import Section from "@/components/common/section";
import SurfaceList from "@/components/common/surface-list";
import LandlordEvidence from "@/components/conditions/landlord-evidence";
import DocumentsSection from "@/components/documents/documents-section";
import Breadcrumbs from "@/components/layout/breadcrumbs";
import { DetailSkeleton } from "@/components/layout/page-skeletons";
import RequestsSection from "@/components/requests/requests-section";
import { waitingRecordIds } from "@/components/requests/waiting-records";
import { PropertyRoutes } from "@/constants/properties";
import {
  TenancyAccess,
  TenancyRoutes,
  TenancyStatusLabel,
} from "@/constants/tenancies";
import { Route } from "@/constants/web-routes";
import type { TenancyAudience } from "@/types/tenancies/models";
import { formatDate } from "@/utils/format-date";
import { formatMoney, formatRent } from "@/utils/rent";
import { Pencil } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import InvitationsSection from "./invitations-section";
import TenancyActions from "./tenancy-actions";
import TermChangePanel from "./term-change-panel";
import TermHistory from "./term-history";

type TenancyDetailProp = Readonly<{
  audience: TenancyAudience;
  params: Promise<{ id: string }>;
}>;

export default function TenancyDetailPage(props: TenancyDetailProp) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <TenancyDetail {...props} />
    </Suspense>
  );
}

async function TenancyDetail({ audience, params }: TenancyDetailProp) {
  const { id } = await params;
  const { data: tenancy, error } = await handleGetTenancy(id, audience);
  if (error?.status === 404) notFound();
  if (error) {
    return (
      <p role="alert" className="text-error">
        {error.message}
      </p>
    );
  }

  const reports =
    audience === "landlord"
      ? (await handleGetUnitEvidence(tenancy.unit.id)).data
      : (await handleGetAdminEvidence(tenancy.unit.id)).data;
  const documents = (
    await handleGetUnitDocuments(audience, tenancy.unit.id)
  ).data?.filter((document) => document.tenancy_id === tenancy.id);
  const corrections =
    audience === "landlord"
      ? ((await handleGetMyCorrections(null, tenancy.unit.id)).data ?? [])
      : [];
  const removals =
    audience === "landlord"
      ? ((await handleGetMyRemovals(null, tenancy.unit.id)).data ?? [])
      : [];
  const closed = tenancy.status === "ENDED" || tenancy.status === "CANCELLED";
  const details: [string, React.ReactNode][] = [
    ["Status", TenancyStatusLabel[tenancy.status]],
    [
      "Property",
      <Link
        key="property"
        href={PropertyRoutes[audience].detail(tenancy.property.id)}
        className="underline-offset-2 hover:underline"
      >
        {tenancy.property.name ?? tenancy.property.suburb}
      </Link>,
    ],
    ["Unit", tenancy.unit.name],
    [
      "People",
      tenancy.max_occupants
        ? `${tenancy.people_count} of ${tenancy.max_occupants}`
        : String(tenancy.people_count),
    ],
    ["Starts", formatDate(tenancy.start_date)],
    ["Ends", tenancy.end_date ? formatDate(tenancy.end_date) : "Open-ended"],
    [
      "Rent",
      tenancy.rent_amount && tenancy.rent_frequency
        ? formatRent(tenancy.rent_amount, tenancy.rent_frequency)
        : "Not set",
    ],
    [
      "Bond",
      tenancy.bond_amount ? formatMoney(tenancy.bond_amount) : "Not set",
    ],
    ["Notes", tenancy.notes ?? "None"],
  ];

  return (
    <>
      <Breadcrumbs
        trail={[
          { label: "Tenancies", href: TenancyRoutes[audience].list },
          { label: tenancy.reference_no },
        ]}
      />
      <div className="mt-4 mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-heading">{tenancy.reference_no}</h1>
        <div className="flex flex-wrap items-center gap-2">
          {!closed && (
            <Can permission={TenancyAccess[audience].update}>
              <ButtonLink
                href={TenancyRoutes[audience].edit(tenancy.id)}
                variant="quiet"
                className="gap-2"
              >
                <Pencil aria-hidden className="size-4" />
                Edit tenancy
              </ButtonLink>
            </Can>
          )}
          <TenancyActions
            audience={audience}
            tenancyId={tenancy.id}
            status={tenancy.status}
          />
        </div>
      </div>
      {tenancy.pending_change && (
        <TermChangePanel
          audience={audience}
          tenancyId={tenancy.id}
          change={tenancy.pending_change}
        />
      )}
      <dl className="divide-y divide-default rounded-xl border border-default">
        {details.map(([label, value]) => (
          <div key={label} className="grid gap-1 p-4 sm:grid-cols-[12rem_1fr]">
            <dt className="text-sm text-fg-secondary">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <Section title="Tenants">
        {tenancy.tenants.length === 0 ? (
          <EmptyNote>
            {closed
              ? "No tenants are on this tenancy."
              : "No one has joined yet. Invite a tenant below."}
          </EmptyNote>
        ) : (
          <SurfaceList>
            {tenancy.tenants.map((tenant) => (
              <li
                key={tenant.user_id}
                className="flex flex-wrap items-center justify-between gap-2 p-4"
              >
                {audience === "admin" ? (
                  <Link
                    href={Route.admin.user(tenant.user_id)}
                    className="font-medium underline-offset-2 hover:underline"
                  >
                    {tenant.first_name} {tenant.last_name}
                  </Link>
                ) : (
                  <span className="font-medium">
                    {tenant.first_name} {tenant.last_name}
                  </span>
                )}
                <span className="text-sm text-fg-secondary">
                  {tenant.is_primary && "Primary · "}Joined{" "}
                  {formatDate(tenant.joined_at)}
                </span>
              </li>
            ))}
          </SurfaceList>
        )}
      </Section>

      <InvitationsSection
        audience={audience}
        tenancyId={tenancy.id}
        invitations={tenancy.invitations}
        closed={closed}
      />

      {documents && (
        <DocumentsSection
          audience={audience}
          documents={documents}
          tenancyId={tenancy.id}
          unitId={tenancy.unit.id}
          canUpload={audience === "landlord" && !closed}
        />
      )}

      {reports && (
        <LandlordEvidence
          reports={reports}
          audience={audience === "landlord" ? "landlord" : "admin"}
          waitingIds={waitingRecordIds(corrections, removals)}
        />
      )}

      <RequestsSection
        corrections={corrections}
        removals={removals}
        mySide="LANDLORD"
      />

      <TermHistory changes={tenancy.term_history} />
    </>
  );
}
