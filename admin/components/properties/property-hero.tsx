import ButtonLink from "@/components/common/button-link";
import Can from "@/components/common/can";
import StatusBadge from "@/components/common/status-badge";
import {
  PropertyAccess,
  PropertyRoutes,
  PropertyStatusLabel,
  PUBLIC_LISTING_STATUSES,
} from "@/constants/properties";
import { PropertyStatusTone, toneFor } from "@/constants/status-tones";
import { TenancyAccess, TenancyRoutes } from "@/constants/tenancies";
import type {
  PropertyAudience,
  PropertyDetail,
} from "@/types/properties/models";
import { formatAddress, propertyTitle } from "@/utils/property-address";
import { fileUrl } from "@/utils/property-files";
import { FilePlus2, Home, Pencil } from "lucide-react";
import Image from "next/image";

import DeletePropertyButton from "./delete-property-button";

type PropertyHeroProp = Readonly<{
  audience: PropertyAudience;
  property: PropertyDetail;
}>;

export default function PropertyHero({ audience, property }: PropertyHeroProp) {
  const title = propertyTitle(property);
  const isListed = PUBLIC_LISTING_STATUSES.includes(property.listing_status);

  return (
    <header className="overflow-hidden rounded-xl border border-default bg-background">
      <div className="relative flex aspect-[16/6] max-h-64 w-full items-center justify-center bg-subtle">
        {property.cover_file_id ? (
          <Image
            src={fileUrl(audience, property.id, property.cover_file_id)}
            alt=""
            fill
            unoptimized
            priority
            sizes="(min-width: 1024px) 70vw, 100vw"
            className="object-cover"
          />
        ) : (
          <Home
            aria-hidden
            className="size-10 text-fg-tertiary"
            strokeWidth={1.5}
          />
        )}
      </div>
      <div className="flex flex-wrap items-start justify-between gap-4 p-5">
        <div className="min-w-0">
          <h1 className="text-heading break-words">{title}</h1>
          <p className="mt-1 text-body-sm break-words text-fg-secondary">
            {formatAddress(property)}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <StatusBadge
              tone={toneFor(PropertyStatusTone, property.property_status)}
            >
              {PropertyStatusLabel[property.property_status]}
            </StatusBadge>
            {isListed && <StatusBadge tone="attention">Listed</StatusBadge>}
          </div>
        </div>
        <Can permission={PropertyAccess[audience].update}>
          <div className="flex flex-wrap gap-2">
            <Can permission={TenancyAccess[audience].create}>
              <ButtonLink
                href={`${TenancyRoutes[audience].create}?property=${property.id}`}
                variant="quiet"
                className="gap-2"
              >
                <FilePlus2 aria-hidden className="size-4" />
                New tenancy
              </ButtonLink>
            </Can>
            <ButtonLink
              href={PropertyRoutes[audience].edit(property.id)}
              variant="quiet"
              className="gap-2"
            >
              <Pencil aria-hidden className="size-4" />
              Edit
            </ButtonLink>
            {audience === "admin" && (
              <DeletePropertyButton id={property.id} title={title} />
            )}
          </div>
        </Can>
      </div>
    </header>
  );
}
