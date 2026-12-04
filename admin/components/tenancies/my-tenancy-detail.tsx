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
import {
  CalendarDays,
  CircleDollarSign,
  FileText,
  Landmark,
  MapPin,
  ReceiptText,
} from "lucide-react";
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

  const rent =
    tenancy.rent_amount && tenancy.rent_frequency
      ? formatRent(tenancy.rent_amount, tenancy.rent_frequency)
      : "Not set yet";
  const bond = tenancy.bond_amount
    ? formatMoney(tenancy.bond_amount)
    : "Not set yet";

  return (
    <>
      <Breadcrumbs
        trail={[
          { label: "Tenancies", href: Route.tenant.tenancies },
          { label: placeName(tenancy) },
        ]}
      />
      <section className="relative mt-4 overflow-hidden rounded-2xl bg-brand px-5 py-6 text-on-brand shadow-medium sm:px-8 sm:py-8">
        <div className="absolute -right-12 -top-16 size-56 rounded-full border-[24px] border-white/10" />
        <div className="absolute -bottom-20 right-14 size-52 rotate-12 rounded-[2.5rem] bg-white/10" />
        <div className="relative max-w-2xl">
          <span className="inline-flex rounded-full border border-white/20 bg-white/15 px-3 py-1 text-caption backdrop-blur-sm">
            {TenantTenancyStatusLabel[tenancy.status]}
          </span>
          <p className="mt-5 text-body-sm font-medium text-white/75">
            Your tenancy
          </p>
          <h1 className="mt-1 text-display tracking-tight sm:text-3xl">
            {placeName(tenancy)}
          </h1>
          <p className="mt-2 flex items-start gap-2 text-body-sm text-white/80 sm:text-body">
            <MapPin
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
              strokeWidth={2}
            />
            {addressText(tenancy)}
          </p>
        </div>
        <dl className="relative mt-7 grid grid-cols-2 divide-x divide-white/15 overflow-hidden rounded-xl border border-white/15 bg-white/10 backdrop-blur-sm sm:max-w-xl">
          <div className="min-w-0 p-3.5 sm:p-4">
            <dt className="text-caption text-white/65">Rent</dt>
            <dd className="mt-1 truncate font-semibold">{rent}</dd>
          </div>
          <div className="min-w-0 p-3.5 sm:p-4">
            <dt className="text-caption text-white/65">You joined</dt>
            <dd className="mt-1 truncate font-semibold">
              {formatDate(tenancy.joined_at)}
            </dd>
          </div>
        </dl>
      </section>
      {tenancy.pending_change && (
        <TermChangeReview
          tenancyId={tenancy.id}
          change={tenancy.pending_change}
        />
      )}
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <DetailGroup
          title="Your home"
          icon={<MapPin aria-hidden="true" size={19} strokeWidth={2} />}
        >
          <DetailRow
            label="Renting"
            value={`${tenancy.unit.name} · ${UnitTypeLabel[tenancy.unit.unit_type]}`}
          />
          {tenancy.unit.description && (
            <DetailRow
              label="About this home"
              value={tenancy.unit.description}
            />
          )}
          <DetailRow label="Address" value={addressText(tenancy)} />
        </DetailGroup>
        <DetailGroup
          title="Tenancy details"
          icon={<FileText aria-hidden="true" size={19} strokeWidth={2} />}
        >
          <DetailRow
            label="Tenancy dates"
            value={periodText(tenancy)}
            icon={<CalendarDays aria-hidden="true" size={16} strokeWidth={2} />}
          />
          {tenancy.left_at && (
            <DetailRow label="You left" value={formatDate(tenancy.left_at)} />
          )}
          <DetailRow
            label="Landlord"
            value={tenancy.landlord ?? "Not set yet"}
            icon={<Landmark aria-hidden="true" size={16} strokeWidth={2} />}
          />
          <DetailRow
            label="Reference"
            value={tenancy.reference_no}
            icon={<ReceiptText aria-hidden="true" size={16} strokeWidth={2} />}
          />
        </DetailGroup>
      </div>
      <section
        aria-labelledby="financial-heading"
        className="mt-5 overflow-hidden rounded-2xl border border-default bg-background"
      >
        <div className="flex items-center gap-3 border-b border-default px-5 py-4 sm:px-6">
          <span className="grid size-9 place-items-center rounded-xl bg-brand-subtle text-fg-brand">
            <CircleDollarSign aria-hidden="true" size={19} strokeWidth={2} />
          </span>
          <div>
            <h2 id="financial-heading" className="text-section">
              Your rental terms
            </h2>
            <p className="text-body-sm text-fg-secondary">
              The terms set for this tenancy.
            </p>
          </div>
        </div>
        <dl className="grid divide-y divide-default sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <div className="p-5 sm:px-6">
            <dt className="text-caption text-fg-tertiary">Rent</dt>
            <dd className="mt-1 text-heading">{rent}</dd>
          </div>
          <div className="p-5 sm:px-6">
            <dt className="text-caption text-fg-tertiary">Bond</dt>
            <dd className="mt-1 text-heading">{bond}</dd>
          </div>
        </dl>
      </section>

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

function DetailGroup({
  title,
  icon,
  children,
}: Readonly<{
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}>) {
  return (
    <section className="overflow-hidden rounded-2xl border border-default bg-background">
      <div className="flex items-center gap-3 border-b border-default px-5 py-4 sm:px-6">
        <span className="grid size-9 place-items-center rounded-xl bg-muted text-fg-brand">
          {icon}
        </span>
        <h2 className="text-section">{title}</h2>
      </div>
      <dl className="divide-y divide-default">{children}</dl>
    </section>
  );
}

function DetailRow({
  label,
  value,
  icon,
}: Readonly<{ label: string; value: string; icon?: React.ReactNode }>) {
  return (
    <div className="p-5 sm:px-6">
      <dt className="flex items-center gap-1.5 text-caption text-fg-tertiary">
        {icon}
        {label}
      </dt>
      <dd className="mt-1.5 text-body font-medium text-fg-primary">{value}</dd>
    </div>
  );
}
