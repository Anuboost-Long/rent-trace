import StatusBadge from "@/components/common/status-badge";
import {
  PropertyRoutes,
  PropertyStatusLabel,
  PropertyTypeLabel,
  PUBLIC_LISTING_STATUSES,
} from "@/constants/properties";
import { PropertyStatusTone, toneFor } from "@/constants/status-tones";
import type {
  PropertyAudience,
  PropertySummary,
} from "@/types/properties/models";
import { propertyTitle } from "@/utils/property-address";
import { fileUrl } from "@/utils/property-files";
import { ArrowRight, House } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type PropertyCardProp = Readonly<{
  audience: PropertyAudience;
  property: PropertySummary;
}>;

const unitSummary = (property: PropertySummary) =>
  property.unit_count === 0
    ? "No units yet"
    : `${property.occupied_unit_count} of ${property.unit_count} ${
        property.unit_count === 1 ? "unit" : "units"
      } let`;

export default function PropertyCard({ audience, property }: PropertyCardProp) {
  const isListed = PUBLIC_LISTING_STATUSES.includes(property.listing_status);

  return (
    <Link
      href={PropertyRoutes[audience].detail(property.id)}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-default bg-background transition-shadow hover:border-strong hover:shadow-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-border motion-reduce:transition-none"
    >
      <span className="relative flex aspect-video items-center justify-center bg-brand-subtle">
        {property.cover_file_id ? (
          <Image
            src={fileUrl(audience, property.id, property.cover_file_id)}
            alt=""
            fill
            unoptimized
            sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw"
            className="object-cover"
          />
        ) : (
          <span className="grid size-14 place-items-center rounded-2xl border border-default bg-background text-fg-brand">
            <House aria-hidden className="size-7" strokeWidth={1.5} />
          </span>
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col p-4">
        <span className="flex flex-wrap gap-2">
          <StatusBadge
            tone={toneFor(PropertyStatusTone, property.property_status)}
          >
            {PropertyStatusLabel[property.property_status]}
          </StatusBadge>
          {isListed && <StatusBadge tone="attention">Listed</StatusBadge>}
        </span>
        <span className="mt-3 text-section wrap-anywhere">
          {propertyTitle(property)}
        </span>
        <span className="mt-1 text-body-sm wrap-anywhere text-fg-secondary">
          {property.property_name && `${property.address_line_1}, `}
          {property.suburb} {property.state} {property.postcode}
        </span>
        <span className="mt-auto pt-4">
          <span className="flex items-center justify-between gap-3 border-t border-default pt-3">
            <span className="flex min-w-0 flex-wrap gap-x-2 gap-y-1 text-body-sm">
              <span className="font-medium">{unitSummary(property)}</span>
              <span className="text-fg-secondary">
                {PropertyTypeLabel[property.property_type]}
              </span>
            </span>
            <ArrowRight
              aria-hidden
              className="size-4 shrink-0 text-fg-brand transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
            />
          </span>
        </span>
      </span>
    </Link>
  );
}
