import { handleGetNotifications } from "@/api/services/notifications/serve-action";
import ButtonLink from "@/components/common/button-link";
import Can from "@/components/common/can";
import LoadError from "@/components/common/load-error";
import Section from "@/components/common/section";
import SurfaceList from "@/components/common/surface-list";
import NotificationItem from "@/components/notifications/notification-item";
import { notificationHref } from "@/constants/notifications";
import { PropertyAccess } from "@/constants/properties";
import { Route } from "@/constants/web-routes";
import clsx from "clsx";
import { ArrowRight, Bell, Plus } from "lucide-react";
import Link from "next/link";

import { attentionItems, getLandlordFigures } from "./landlord-attention";
import StatusSplit from "./status-split";

const RECENT_UPDATES = 5;

export default async function LandlordOverview() {
  const [{ data, error }, updates] = await Promise.all([
    getLandlordFigures(),
    handleGetNotifications({ page: 1 }),
  ]);
  const properties = data?.properties;
  const tenancies = data?.tenancies;
  const maintenance = data?.maintenance;
  const items = data ? attentionItems(data) : [];
  const recent = updates.data?.results.slice(0, RECENT_UPDATES) ?? [];

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:items-start">
      <div className="flex min-w-0 flex-col gap-8">
        {error && (
          <Section title="Portfolio overview" flush>
            <div className="rounded-xl border border-default bg-subtle p-4 sm:p-5">
              <LoadError error={error} />
            </div>
          </Section>
        )}
        {items.length > 0 && (
          <Section title="Needs your attention" flush>
            <SurfaceList>
              {items.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className={clsx(
                      "group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-3 sm:gap-4 sm:p-4",
                      "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-border",
                      item.count > 0
                        ? "bg-brand-subtle/60 hover:bg-brand-subtle"
                        : "hover:bg-subtle",
                    )}
                  >
                    <span
                      className={clsx(
                        "grid min-h-10 min-w-10 place-items-center rounded-lg px-2 text-section font-semibold tabular-nums sm:min-h-12 sm:min-w-12",
                        item.count > 0
                          ? "bg-brand text-on-brand"
                          : "bg-muted text-fg-tertiary",
                      )}
                    >
                      {item.count.toLocaleString("en-AU")}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold">{item.label}</span>
                      <span className="block text-body-sm text-fg-secondary">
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
        {(tenancies || maintenance) && (
          <StatusSplit
            tenancies={tenancies?.by_status ?? null}
            issues={maintenance?.by_status ?? null}
            tenanciesHref={Route.landlord.tenancies}
            issuesHref={Route.landlord.maintenance}
          />
        )}
        {data && items.length === 0 && !properties && (
          <p className="text-fg-secondary">
            Your role doesn&apos;t show any portfolio figures here yet.
          </p>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-8">
        {properties && (
          <Section
            title="Portfolio"
            flush
            action={
              <Link href={Route.landlord.properties} className={sectionLink}>
                View properties
              </Link>
            }
          >
            <div className="rounded-xl border border-default bg-subtle p-4 sm:p-5">
              <dl className="grid grid-cols-2 gap-3">
                <div className="min-w-0">
                  <dt className="text-body-sm text-fg-secondary">Properties</dt>
                  <dd className="mt-1 text-display tabular-nums wrap-anywhere">
                    {properties.properties.toLocaleString("en-AU")}
                  </dd>
                </div>
                <div className="min-w-0 border-l border-default pl-4">
                  <dt className="text-body-sm text-fg-secondary">Units</dt>
                  <dd className="mt-1 text-display tabular-nums wrap-anywhere">
                    {properties.units.toLocaleString("en-AU")}
                  </dd>
                </div>
              </dl>
              {properties.properties === 0 && (
                <Can permission={PropertyAccess.landlord.create}>
                  <ButtonLink
                    href={Route.landlord.property_new}
                    className="mt-4 w-full gap-2 sm:w-auto"
                  >
                    <Plus aria-hidden className="size-4 shrink-0" />
                    Add a property
                  </ButtonLink>
                </Can>
              )}
            </div>
          </Section>
        )}
        <Section
          title="Recent updates"
          flush
          action={
            <Link href={Route.landlord.notifications} className={sectionLink}>
              View updates
            </Link>
          }
        >
          {updates.error ? (
            <p
              role="alert"
              className="rounded-xl border border-error-border bg-error-background p-4 text-body-sm text-error"
            >
              {updates.error.status === 403
                ? "Your account doesn’t have access to updates."
                : "Recent updates couldn’t be loaded. Refresh the page to try again."}
            </p>
          ) : recent.length === 0 ? (
            <div className="flex items-start gap-3 rounded-xl border border-default bg-subtle p-4">
              <Bell aria-hidden className="mt-0.5 size-5 shrink-0 text-fg-tertiary" />
              <div className="min-w-0">
                <p className="font-medium">No updates yet</p>
                <p className="mt-1 text-body-sm text-fg-secondary">
                  Updates about your properties will show up here.
                </p>
              </div>
            </div>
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

    </div>
  );
}

const sectionLink =
  "inline-flex min-h-11 shrink-0 items-center rounded text-body-sm font-semibold text-fg-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-border";
