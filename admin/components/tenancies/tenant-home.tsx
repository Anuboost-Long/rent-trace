import { handleGetIssueCategories } from "@/api/services/maintenance/serve-action";
import { handleGetMyTenancies } from "@/api/services/tenancies/serve-action";
import ButtonLink from "@/components/common/button-link";
import StatusBadge from "@/components/common/status-badge";
import ReportIssueButton from "@/components/maintenance/report-issue-button";
import { UnitTypeLabel } from "@/constants/properties";
import { TenancyStatusTone, toneFor } from "@/constants/status-tones";
import { TenantTenancyStatusLabel } from "@/constants/tenancies";
import { Route } from "@/constants/web-routes";
import type { ServiceCategory } from "@/types/providers/models";
import type { MyTenancy } from "@/types/tenancies/models";
import { formatDate } from "@/utils/format-date";
import { formatMoney, formatRent } from "@/utils/rent";
import { ArrowRight } from "lucide-react";

import { addressText, placeName } from "./my-tenancy-card";

export default async function TenantHome() {
  const [{ data, error }, categories] = await Promise.all([
    handleGetMyTenancies(),
    handleGetIssueCategories(),
  ]);
  if (error) {
    return (
      <p role="alert" className="text-error">
        {error.message}
      </p>
    );
  }

  const current = data.filter((tenancy) => tenancy.is_current);
  const hasHistory = data.some((tenancy) => !tenancy.is_current);

  return (
    <section aria-labelledby="home-heading">
      <h2 id="home-heading" className="mb-3 text-section">
        Where you live
      </h2>
      {current.length === 0 ? (
        <NoTenancy />
      ) : (
        <ul className="space-y-6">
          {current.map((tenancy) => (
            <li key={tenancy.id}>
              <HomePanel tenancy={tenancy} categories={categories.data ?? []} />
            </li>
          ))}
        </ul>
      )}
      {hasHistory && (
        <ButtonLink
          href={Route.tenant.tenancies}
          variant="quiet"
          className="mt-4 gap-2"
        >
          Rental history
          <ArrowRight aria-hidden className="size-4" />
        </ButtonLink>
      )}
    </section>
  );
}

function NoTenancy() {
  return (
    <div className="rounded-2xl border border-default bg-subtle p-4 sm:p-6">
      <p className="text-section">No current tenancy yet</p>
      <p className="mt-1 max-w-prose text-fg-secondary">
        When a landlord adds you to a tenancy, your home shows up here.
      </p>
      <ButtonLink href={Route.listings} className="mt-4 max-sm:w-full">
        Browse rentals
      </ButtonLink>
    </div>
  );
}

function HomePanel({
  tenancy,
  categories,
}: Readonly<{ tenancy: MyTenancy; categories: ServiceCategory[] }>) {
  const facts: [string, string][] = [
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
    ["Landlord", tenancy.landlord ?? "—"],
    ["Moved in", formatDate(tenancy.joined_at)],
  ];

  return (
    <article className="overflow-hidden rounded-2xl border border-default bg-background">
      <div className="bg-brand-subtle p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h3 className="min-w-0 text-heading wrap-anywhere sm:text-display">
            {placeName(tenancy)}
          </h3>
          <StatusBadge tone={toneFor(TenancyStatusTone, tenancy.status)}>
            {TenantTenancyStatusLabel[tenancy.status]}
          </StatusBadge>
        </div>
        <p className="mt-2 wrap-anywhere text-fg-secondary">
          {addressText(tenancy)}
        </p>
        <p className="mt-2 text-body-sm wrap-anywhere">
          <span className="font-medium">{tenancy.unit.name}</span>
          <span className="text-fg-tertiary">
            {" "}
            · {UnitTypeLabel[tenancy.unit.unit_type]}
          </span>
        </p>
      </div>
      <dl className="grid grid-cols-2 gap-px border-t border-default bg-default sm:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label} className="min-w-0 bg-background p-3 sm:p-5">
            <dt className="text-body-sm text-fg-secondary">{label}</dt>
            <dd className="mt-1 text-body-sm font-medium wrap-anywhere sm:text-body">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-2 border-t border-default p-4 sm:flex sm:flex-wrap sm:items-center sm:px-6">
        {tenancy.status === "ACTIVE" && (
          <ReportIssueButton
            categories={categories}
            tenancies={[
              {
                id: tenancy.id,
                label: `${placeName(tenancy)}, ${tenancy.unit.name}`,
              },
            ]}
          />
        )}
        <ButtonLink href={Route.tenant.tenancy(tenancy.id)} variant="secondary">
          View tenancy
        </ButtonLink>
      </div>
    </article>
  );
}
