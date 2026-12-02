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
import { Home } from "lucide-react";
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
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-default bg-background transition-shadow hover:shadow-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-border motion-reduce:transition-none"
    >
      <span className="relative flex aspect-[16/9] items-center justify-center bg-subtle">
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
          <Home
            aria-hidden
            className="size-8 text-fg-tertiary"
            strokeWidth={1.5}
          />
        )}
        <span className="absolute top-3 left-3 flex flex-wrap gap-2">
          <StatusBadge
            tone={toneFor(PropertyStatusTone, property.property_status)}
          >
            {PropertyStatusLabel[property.property_status]}
          </StatusBadge>
          {isListed && <StatusBadge tone="attention">Listed</StatusBadge>}
        </span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1 p-4">
        <span className="truncate text-section">{propertyTitle(property)}</span>
        <span className="truncate text-body-sm text-fg-secondary">
          {property.suburb} {property.state} {property.postcode}
        </span>
        <span className="mt-2 truncate text-body-sm text-fg-tertiary">
          {PropertyTypeLabel[property.property_type]} · {unitSummary(property)}
        </span>
      </span>
    </Link>
  );
}
