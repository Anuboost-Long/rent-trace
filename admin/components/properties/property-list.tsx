import { handleGetProperties } from "@/api/services/properties/serve-action";
import ButtonLink from "@/components/common/button-link";
import Can from "@/components/common/can";
import LoadError from "@/components/common/load-error";
import StatusBadge from "@/components/common/status-badge";
import DataTable, { type Column } from "@/components/common/table/data-table";
import Pagination from "@/components/common/table/pagination";
import { CardsSkeleton, ListSkeleton } from "@/components/layout/page-skeletons";
import {
  PropertyAccess,
  PropertyRoutes,
  PropertyStatusLabel,
  PropertyTypeLabel,
} from "@/constants/properties";
import { PropertyStatusTone, toneFor } from "@/constants/status-tones";
import type {
  PropertyAudience,
  PropertySummary,
} from "@/types/properties/models";
import { ownerName, propertyTitle } from "@/utils/property-address";
import clsx from "clsx";
import { House, Plus, Search } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import PropertiesFilter from "./properties-filter";
import PropertyCard from "./property-card";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type PropertyListProp = Readonly<{
  audience: PropertyAudience;
  searchParams: SearchParams;
}>;

const COPY = {
  admin: "Properties set up for landlords.",
  landlord: "Properties and units you own.",
};

const first = (value: string | string[] | undefined) =>
  typeof value === "string" ? value : undefined;

const columnsFor = (audience: PropertyAudience): Column<PropertySummary>[] => [
  {
    header: "Property",
    cell: (property) => (
      <>
        <span className="font-medium">{propertyTitle(property)}</span>
        <p className="text-xs text-fg-tertiary">
          {property.suburb} {property.state} {property.postcode}
        </p>
      </>
    ),
  },
  {
    header: "Type",
    cell: (property) => PropertyTypeLabel[property.property_type],
  },
  ...(audience === "admin"
    ? [
        {
          header: "Owner",
          cell: (property: PropertySummary) =>
            property.owner ? ownerName(property.owner) : "—",
        },
      ]
    : []),
  { header: "Units", cell: (property) => property.unit_count },
  {
    header: "Status",
    cell: (property) => (
      <StatusBadge tone={toneFor(PropertyStatusTone, property.property_status)}>
        {PropertyStatusLabel[property.property_status]}
      </StatusBadge>
    ),
  },
];

export default function PropertyListPage({
  audience,
  searchParams,
}: PropertyListProp) {
  const isLandlord = audience === "landlord";

  return (
    <>
      <div
        className={clsx(
          "mb-6 flex flex-wrap items-start justify-between gap-4",
          isLandlord &&
            "rounded-2xl border border-default bg-brand-subtle p-4 sm:p-6",
        )}
      >
        <div className="min-w-0">
          <h1 className={isLandlord ? "text-display" : "text-heading"}>
            Properties
          </h1>
          <p className="mt-1 text-fg-secondary">{COPY[audience]}</p>
        </div>
        {!isLandlord && (
          <Can permission={PropertyAccess[audience].create}>
            <ButtonLink href={PropertyRoutes[audience].create} className="gap-2">
              <Plus aria-hidden className="size-4" />
              New property
            </ButtonLink>
          </Can>
        )}
      </div>
      <Suspense fallback={isLandlord ? <CardsSkeleton /> : <ListSkeleton />}>
        <PropertyList audience={audience} searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const hasFilter = (filters: { q?: string; status?: string }) =>
  Boolean(filters.q || filters.status);

async function PropertyList({ audience, searchParams }: PropertyListProp) {
  const query = await searchParams;
  const filters = { q: first(query.q), status: first(query.status) };
  const page = Number(first(query.page)) || 1;
  const { data, error } = await handleGetProperties(
    { ...filters, page },
    audience,
  );

  const hrefForPage = (target: number) => {
    const params = new URLSearchParams(
      Object.entries({ ...filters, page: target }).flatMap(([key, value]) =>
        value ? [[key, String(value)]] : [],
      ),
    );
    return `${PropertyRoutes[audience].list}?${params}`;
  };

  if (audience === "landlord") {
    const filtered = hasFilter(filters);
    const firstProperty = data?.count === 0 && !filtered;
    return (
      <>
        {!firstProperty && (
          <>
            <section
              aria-label="Search properties"
              className="mb-5 rounded-xl border border-default bg-subtle p-4 sm:p-5"
            >
              <PropertiesFilter
                key={JSON.stringify(filters)}
                audience={audience}
                {...filters}
              />
            </section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <p className="text-body-sm text-fg-secondary">
                {data
                  ? `${data.count.toLocaleString("en-AU")} ${data.count === 1 ? "property" : "properties"}`
                  : "Property directory"}
              </p>
              <Can permission={PropertyAccess.landlord.create}>
                <ButtonLink
                  href={PropertyRoutes.landlord.create}
                  className="gap-2"
                >
                  <Plus aria-hidden className="size-4 shrink-0" />
                  New property
                </ButtonLink>
              </Can>
            </div>
          </>
        )}
        {error ? (
          <div className="rounded-xl border border-default bg-background p-4 sm:p-6">
            <LoadError error={error} />
          </div>
        ) : data.results.length === 0 ? (
          <LandlordPropertyEmpty
            firstProperty={firstProperty}
            filtered={filtered}
          />
        ) : (
          <>
            <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {data.results.map((property) => (
                <li key={property.id} className="min-w-0">
                  <PropertyCard audience={audience} property={property} />
                </li>
              ))}
            </ul>
            <Pagination
              page={data.page}
              totalPages={data.total_pages}
              count={data.count}
              hrefForPage={hrefForPage}
            />
          </>
        )}
      </>
    );
  }

  return (
    <>
      <section className="mb-6 rounded-xl border border-default bg-background">
        <div className="border-b border-default px-5 py-4">
          <h2 className="text-section">Property directory</h2>
          <p className="mt-1 text-body-sm text-fg-secondary">
            {error
              ? "Search and filter properties"
              : `${data.count.toLocaleString("en-GB")} ${data.count === 1 ? "property" : "properties"} found`}
          </p>
        </div>
        <div className="px-5 pt-4">
          <PropertiesFilter audience={audience} {...filters} />
        </div>
      </section>
      {error ? (
        <LoadError error={error} />
      ) : (
        <DataTable
          caption="Properties"
          columns={columnsFor(audience)}
          rows={data.results}
          rowKey={(property) => property.id}
          rowHref={(property) => PropertyRoutes[audience].detail(property.id)}
          footer={
            <Pagination
              embedded
              page={data.page}
              totalPages={data.total_pages}
              count={data.count}
              hrefForPage={hrefForPage}
            />
          }
          empty={
            hasFilter(filters) ? (
              <>
                <p className="font-medium">No properties match these filters</p>
                <Link
                  href={PropertyRoutes[audience].list}
                  className="mt-2 inline-block text-sm underline"
                >
                  Clear filters
                </Link>
              </>
            ) : (
              <>
                <p className="font-medium">No properties yet</p>
                <Can permission={PropertyAccess[audience].create}>
                  <ButtonLink
                    href={PropertyRoutes[audience].create}
                    variant="quiet"
                    className="mt-2"
                  >
                    Add your first property
                  </ButtonLink>
                </Can>
              </>
            )
          }
        />
      )}
    </>
  );
}

function LandlordPropertyEmpty({
  firstProperty,
  filtered,
}: Readonly<{ firstProperty: boolean; filtered: boolean }>) {
  const Icon = firstProperty ? House : Search;

  return (
    <section className="rounded-2xl border border-dashed border-strong p-5 text-center sm:p-10">
      <span className="mx-auto grid size-12 place-items-center rounded-xl bg-brand-subtle text-fg-brand">
        <Icon aria-hidden className="size-6" />
      </span>
      <h2 className="mt-4 text-section">
        {firstProperty
          ? "No properties yet"
          : filtered
            ? "No properties match this search"
            : "No properties on this page"}
      </h2>
      {firstProperty ? (
        <Can permission={PropertyAccess.landlord.create}>
          <p className="mt-1 text-body-sm text-fg-secondary">
            Add a property to organise its units, photos and rental listing.
          </p>
          <ButtonLink
            href={PropertyRoutes.landlord.create}
            className="mt-4 gap-2"
          >
            <Plus aria-hidden className="size-4 shrink-0" />
            Add your first property
          </ButtonLink>
        </Can>
      ) : (
        <ButtonLink
          href={PropertyRoutes.landlord.list}
          variant="quiet"
          className="mt-4"
        >
          {filtered ? "Clear filters" : "View all properties"}
        </ButtonLink>
      )}
    </section>
  );
}
