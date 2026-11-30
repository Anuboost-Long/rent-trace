import { handleGetNotifications } from "@/api/services/notifications/serve-action";
import LoadError from "@/components/common/load-error";
import Section from "@/components/common/section";
import SurfaceList from "@/components/common/surface-list";
import NotificationItem from "@/components/notifications/notification-item";
import { notificationHref } from "@/constants/notifications";
import { Route } from "@/constants/web-routes";
import clsx from "clsx";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { attentionItems, getLandlordFigures } from "./landlord-attention";
import StatusSplit from "./status-split";

const RECENT_UPDATES = 5;

export default async function LandlordOverview() {
  const [{ data, error }, updates] = await Promise.all([
    getLandlordFigures(),
    handleGetNotifications({ page: 1 }),
  ]);
  if (error) return <LoadError error={error} />;

  const { properties, tenancies, maintenance } = data;
  const items = attentionItems(data);
  const recent = updates.error
    ? []
    : updates.data.results.slice(0, RECENT_UPDATES);

  return (
    <div className="flex flex-col gap-8">
      {items.length > 0 && (
        <Section title="Needs your attention" flush>
          <SurfaceList>
            {items.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className={clsx(
                    "group grid grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-4 p-4",
                    "hover:bg-subtle",
                    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-border",
                  )}
                >
                  <span
                    className={clsx(
                      "grid size-12 place-items-center rounded-lg text-section font-semibold tabular-nums",
                      item.count > 0
                        ? "bg-brand text-on-brand"
                        : "bg-muted text-fg-tertiary",
                    )}
                  >
                    {item.count}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-medium">{item.label}</span>
                    <span className="block truncate text-body-sm text-fg-secondary">
                      {item.hint}
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden
                    className="size-4 text-fg-tertiary transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                  />
                </Link>
              </li>
            ))}
          </SurfaceList>
        </Section>
      )}

      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <div className="flex flex-col gap-8">
          {properties && (
            <Section
              title="Portfolio"
              flush
              action={
                <Link
                  href={Route.landlord.properties}
                  className="text-body-sm font-semibold text-fg-brand hover:underline"
                >
                  See all
                </Link>
              }
            >
              <p className="text-body">
                <span className="text-display tabular-nums">
                  {properties.properties.toLocaleString("en-GB")}
                </span>{" "}
                {properties.properties === 1 ? "property" : "properties"}
                <span className="text-fg-secondary">
                  {" "}
                  · {properties.units.toLocaleString("en-GB")}{" "}
                  {properties.units === 1 ? "unit" : "units"}
                </span>
              </p>
            </Section>
          )}
          <StatusSplit
            tenancies={tenancies?.by_status ?? null}
            issues={maintenance?.by_status ?? null}
            tenanciesHref={Route.landlord.tenancies}
            issuesHref={Route.landlord.maintenance}
          />
        </div>

        <Section
          title="Recent updates"
          flush
          action={
            <Link
              href={Route.landlord.notifications}
              className="text-body-sm font-semibold text-fg-brand hover:underline"
            >
              See all
            </Link>
          }
        >
          {recent.length === 0 ? (
            <p className="text-body-sm text-fg-secondary">
              Nothing new yet. Updates about your properties show up here.
            </p>
          ) : (
            <SurfaceList>
              {recent.map((item) => (
                <li key={item.id}>
                  <NotificationItem
                    notification={item}
                    href={notificationHref(
                      item.kind,
                      item.subject_id,
                      "landlord",
                    )}
                    compact
                  />
                </li>
              ))}
            </SurfaceList>
          )}
        </Section>
      </div>

      {items.length === 0 && !properties && !tenancies && (
        <p className="text-fg-secondary">
          Your role doesn&apos;t show any figures here yet.
        </p>
      )}
    </div>
  );
}
