import { PropertyTypeLabel } from "@/constants/properties";
import { Route } from "@/constants/web-routes";
import type { ListingSummary } from "@/types/listings/models";
import { formatRent } from "@/utils/rent";
import Image from "next/image";
import Link from "next/link";

import { listingPhotoUrl } from "./listing-card";

type FeaturedListingProp = Readonly<{
  listing: ListingSummary & { cover_file_id: number };
}>;

export default function FeaturedListing({ listing }: FeaturedListingProp) {
  return (
    <Link
      href={Route.listing(listing.id)}
      className="group grid overflow-hidden rounded-2xl border border-default bg-subtle focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-border lg:rounded-3xl"
    >
      <span
        className="relative min-w-0 overflow-hidden lg:col-start-1 lg:row-start-1"
      >
        <span className="block aspect-4/3 sm:aspect-video lg:aspect-21/9" />
        <Image
          src={listingPhotoUrl(listing.id, listing.cover_file_id)}
          alt=""
          fill
          priority
          unoptimized
          sizes="(min-width: 1280px) 1216px, 100vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
        />
      </span>
      <span className="relative flex min-w-0 flex-wrap items-end justify-between gap-4 p-4 sm:p-6 lg:col-start-1 lg:row-start-1 lg:self-end lg:bg-linear-to-t lg:from-black/85 lg:via-black/70 lg:to-transparent lg:p-10 lg:pt-24 lg:text-white">
        <span className="min-w-0">
          <span className="block text-2xl font-semibold tracking-tight wrap-anywhere text-balance sm:text-3xl lg:text-5xl">
            {listing.title}
          </span>
          <span className="mt-2 block text-fg-secondary lg:text-white/85">
            {listing.suburb} {listing.state} {listing.postcode}
            {" · "}
            {PropertyTypeLabel[listing.property_type]}
          </span>
          <span className="mt-1 block text-lg font-semibold">
            {listing.from_rent
              ? `From ${formatRent(listing.from_rent.amount, listing.from_rent.frequency)}`
              : "Rent on request"}
          </span>
        </span>
        <span className="inline-flex min-h-11 items-center rounded-lg bg-brand px-5 text-sm font-semibold text-on-brand lg:bg-white lg:text-black">
          View rental
        </span>
      </span>
    </Link>
  );
}
