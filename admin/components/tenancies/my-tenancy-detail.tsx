import { handleGetMyCorrections } from "@/api/services/corrections/serve-action";
import { handleGetTenantDocuments } from "@/api/services/documents/serve-action";
import { handleGetMyEvidence } from "@/api/services/evidence/serve-action";
import { handleGetMyRemovals } from "@/api/services/removals/serve-action";
import { handleGetMyTenancy } from "@/api/services/tenancies/serve-action";
import TenantConditions from "@/components/conditions/tenant-conditions";
import TenantEvidence from "@/components/conditions/tenant-evidence";
import DocumentsSection from "@/components/documents/documents-section";
import Breadcrumbs from "@/components/layout/breadcrumbs";
import { DetailSkeleton } from "@/components/layout/page-skeletons";
import TenantProviders from "@/components/providers/tenant-providers";
import RequestsSection from "@/components/requests/requests-section";
import { waitingRecordIds } from "@/components/requests/waiting-records";
import { UnitTypeLabel } from "@/constants/properties";
import { TenantTenancyStatusLabel } from "@/constants/tenancies";
import { Route } from "@/constants/web-routes";
import { formatDate } from "@/utils/format-date";
import { formatMoney, formatRent } from "@/utils/rent";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { addressText, periodText, placeName } from "./my-tenancy-card";
import TenancyPeople from "./tenancy-people";
import TermChangeReview from "./term-change-review";
import TermHistory from "./term-history";

type MyTenancyDetailProp = Readonly<{ params: Promise<{ id: string }> }>;

export default function MyTenancyDetailPage(props: MyTenancyDetailProp) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <MyTenancyDetail {...props} />
    </Suspense>
  );
}

async function MyTenancyDetail({ params }: MyTenancyDetailProp) {
  const { id } = await params;
  const { data: tenancy, error } = await handleGetMyTenancy(id);
  if (error?.status === 404) notFound();
  if (error) {
    return (
      <p role="alert" className="text-error">
        {error.message}
      </p>
    );
  }

  const { data: reports } = await handleGetMyEvidence(tenancy.id);
  const { data: documents } = await handleGetTenantDocuments(tenancy.id);
  const corrections = (await handleGetMyCorrections(tenancy.id)).data ?? [];
  const removals = (await handleGetMyRemovals(tenancy.id)).data ?? [];
  const waitingIds = waitingRecordIds(corrections, removals);

  const details: [string, string][] = [
    ["Status", TenantTenancyStatusLabel[tenancy.status]],
    ["Property", placeName(tenancy)],
    ["Address", addressText(tenancy)],
    [
      "Renting",
      `${tenancy.unit.name} · ${UnitTypeLabel[tenancy.unit.unit_type]}`,
    ],
    ...(tenancy.unit.description
      ? ([["About", tenancy.unit.description]] as [string, string][])
      : []),
    ["Dates", periodText(tenancy)],
    ["You joined", formatDate(tenancy.joined_at)],
    ...(tenancy.left_at
      ? ([["You left", formatDate(tenancy.left_at)]] as [string, string][])
      : []),
    ["Landlord", tenancy.landlord ?? "—"],
    [
      "Rent",
      tenancy.rent_amount && tenancy.rent_frequency
        ? formatRent(tenancy.rent_amount, tenancy.rent_frequency)
        : "Not set yet",
    ],
    [
      "Bond",
      tenancy.bond_amount ? formatMoney(tenancy.bond_amount) : "Not set yet",
    ],
    ["Reference", tenancy.reference_no],
  ];

  return (
    <>
      <Breadcrumbs
        trail={[
          { label: "Tenancies", href: Route.tenant.tenancies },
          { label: placeName(tenancy) },
        ]}
      />
      <h1 className="mt-4 mb-6 text-heading">
        {placeName(tenancy)}, {tenancy.unit.name}
      </h1>
      {tenancy.pending_change && (
        <TermChangeReview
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

      <TenancyPeople
        tenancyId={tenancy.id}
        youArePrimary={tenancy.is_primary}
        housemates={tenancy.housemates}
        requests={tenancy.housemate_requests}
        canInvite={tenancy.is_current}
        maxPeople={tenancy.max_occupants}
      />

      {tenancy.is_current && <TenantProviders tenancyId={tenancy.id} />}

      {documents && (
        <DocumentsSection
          audience="tenant"
          documents={documents}
          tenancyId={tenancy.id}
          unitId={tenancy.unit.id}
          canUpload={tenancy.is_current}
        />
      )}

      <TenantConditions
        notes={tenancy.unit_conditions}
        tenancyId={tenancy.id}
        canAsk={tenancy.is_current}
        waitingIds={waitingIds}
      />

      <TenantEvidence
        tenancyId={tenancy.id}
        reports={reports ?? []}
        canReport={tenancy.is_current}
        waitingIds={waitingIds}
      />

      <RequestsSection
        corrections={corrections}
        removals={removals}
        mySide="TENANT"
        tenancyId={tenancy.id}
      />

      <TermHistory changes={tenancy.term_history} />
    </>
  );
}
