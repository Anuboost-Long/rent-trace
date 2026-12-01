import { handleGetProperty } from "@/api/services/properties/serve-action";
import Card from "@/components/common/card";
import LoadError from "@/components/common/load-error";
import LocalTime from "@/components/common/local-time";
import TabBar from "@/components/common/tab-bar";
import Breadcrumbs from "@/components/layout/breadcrumbs";
import { DetailSkeleton } from "@/components/layout/page-skeletons";
import PropertyProvidersSection from "@/components/providers/property-providers-section";
import {
  PropertyAccess,
  PropertyRoutes,
  PropertyStatusLabel,
  PropertyTypeLabel,
} from "@/constants/properties";
import type { PropertyAudience } from "@/types/properties/models";
import {
  ownerName,
  propertyTitle,
} from "@/utils/property-address";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import ListingSection from "./listing-section";
import PropertyHero from "./property-hero";
import PropertyFilesSection from "./property-files-section";
import UnitsSection from "./units-section";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type PropertyDetailProp = Readonly<{
  audience: PropertyAudience;
  params: Promise<{ id: string }>;
  searchParams: SearchParams;
}>;

const TABS = [
  { key: "overview", label: "Overview" },
  { key: "files", label: "Photos & files" },
  { key: "providers", label: "Providers", landlordOnly: true },
] as const;

export default function PropertyDetailPage(props: PropertyDetailProp) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <PropertyDetail {...props} />
    </Suspense>
  );
}

async function PropertyDetail({
  audience,
  params,
  searchParams,
}: PropertyDetailProp) {
  const { id } = await params;
  const { tab: requested } = await searchParams;
  const { data: property, error } = await handleGetProperty(id, audience);
  if (error?.status === 404) notFound();
  if (error) return <LoadError error={error} />;

  const title = propertyTitle(property);
  const access = PropertyAccess[audience];
  const tabs = TABS.filter(
    (tab) => !("landlordOnly" in tab) || audience === "landlord",
  );
  const current = tabs.find((tab) => tab.key === requested)?.key ?? tabs[0].key;
  const base = PropertyRoutes[audience].detail(property.id);
  const details: [string, React.ReactNode][] = [
    ["Type", PropertyTypeLabel[property.property_type]],
    ["Status", PropertyStatusLabel[property.property_status]],
    [
      property.owners.length > 1 ? "Owners" : "Owner",
      property.owners.length === 0
        ? "—"
        : property.owners.map((entry) => (
            <p key={entry.owner.id}>
              {ownerName(entry.owner)}{" "}
              <span className="text-fg-tertiary">({entry.owner.email})</span>
            </p>
          )),
    ],
    ["Public description", property.public_description ?? "—"],
    ["Private notes", property.private_notes ?? "—"],
    ["Created", <LocalTime key="Created" iso={property.created_at} />],
    [
      "Last changed",
      <LocalTime key="Last changed" iso={property.updated_at} />,
    ],
  ];

  return (
    <>
      <Breadcrumbs
        trail={[
          { label: "Properties", href: PropertyRoutes[audience].list },
          { label: title },
        ]}
      />
      <div className="mt-4">
        <PropertyHero audience={audience} property={property} />
      </div>
      <TabBar
        label="Property sections"
        className="mt-6 mb-6 border-b border-default"
        tabs={tabs.map((tab) => ({
          label: tab.label,
          href: tab.key === "overview" ? base : `${base}?tab=${tab.key}`,
          active: tab.key === current,
        }))}
      />
      {current === "overview" && (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
          <UnitsSection
            audience={audience}
            propertyId={property.id}
            units={property.units}
            files={property.files}
          />
          <div className="flex flex-col gap-6">
            <ListingSection
              audience={audience}
              propertyId={property.id}
              status={property.listing_status}
            />
            <Card title="Details">
              <dl className="divide-y divide-default">
                {details.map(([label, value]) => (
                  <div
                    key={label}
                    className="grid gap-1 py-3 first:pt-0 last:pb-0"
                  >
                    <dt className="text-caption text-fg-secondary">{label}</dt>
                    <dd className="text-body-sm break-words whitespace-pre-line">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </Card>
          </div>
        </div>
      )}
      {current === "files" && (
        <PropertyFilesSection
          audience={audience}
          propertyId={property.id}
          files={property.files.filter((file) => file.unit_id === null)}
          managePermission={access.update}
        />
      )}
      {current === "providers" && (
        <PropertyProvidersSection propertyId={property.id} />
      )}
    </>
  );
}
