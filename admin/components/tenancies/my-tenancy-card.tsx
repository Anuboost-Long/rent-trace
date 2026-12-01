import StatusBadge from "@/components/common/status-badge";
import { TenancyStatusTone, toneFor } from "@/constants/status-tones";
import { TenantTenancyStatusLabel } from "@/constants/tenancies";
import { Route } from "@/constants/web-routes";
import type { MyTenancy } from "@/types/tenancies/models";
import { formatDate } from "@/utils/format-date";
import { formatRent } from "@/utils/rent";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

export const placeName = (tenancy: MyTenancy) =>
  tenancy.property.name ?? tenancy.property.suburb;

export const addressText = ({ property }: MyTenancy) =>
  [
    property.address_line_1,
    property.address_line_2,
    `${property.suburb} ${property.state} ${property.postcode}`,
  ]
    .filter(Boolean)
    .join(", ");

export const periodText = (tenancy: MyTenancy) =>
  tenancy.end_date
    ? `${formatDate(tenancy.start_date)} – ${formatDate(tenancy.end_date)}`
    : `From ${formatDate(tenancy.start_date)}`;

export default function MyTenancyCard({
  tenancy,
}: Readonly<{ tenancy: MyTenancy }>) {
  return (
    <Link
      href={Route.tenant.tenancy(tenancy.id)}
      className="group flex h-full flex-col rounded-xl border border-default p-4 transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-border motion-reduce:transition-none sm:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <StatusBadge tone={toneFor(TenancyStatusTone, tenancy.status)}>
          {TenantTenancyStatusLabel[tenancy.status]}
        </StatusBadge>
        <ChevronRight aria-hidden className="size-4 shrink-0 text-fg-tertiary" />
      </div>
      <h3 className="mt-3 text-section wrap-anywhere group-hover:text-fg-brand">
        {placeName(tenancy)}
      </h3>
      <p className="mt-1 text-body-sm wrap-anywhere text-fg-secondary">
        {tenancy.unit.name} · {tenancy.property.suburb} {tenancy.property.state}
      </p>
      <dl className="mt-4 space-y-2 border-t border-default pt-3 text-body-sm">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
          <dt className="text-fg-secondary">Dates</dt>
          <dd className="text-right wrap-anywhere">{periodText(tenancy)}</dd>
        </div>
        {tenancy.rent_amount && tenancy.rent_frequency && (
          <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
            <dt className="text-fg-secondary">Rent</dt>
            <dd className="text-right wrap-anywhere">
              {formatRent(tenancy.rent_amount, tenancy.rent_frequency)}
            </dd>
          </div>
        )}
        {tenancy.landlord && (
          <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
            <dt className="text-fg-secondary">Landlord</dt>
            <dd className="text-right wrap-anywhere">{tenancy.landlord}</dd>
          </div>
        )}
      </dl>
    </Link>
  );
}
