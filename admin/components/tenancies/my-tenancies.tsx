import { handleGetMyTenancies } from "@/api/services/tenancies/serve-action";
import ButtonLink from "@/components/common/button-link";
import StatusBadge from "@/components/common/status-badge";
import { TenancyStatusTone, toneFor } from "@/constants/status-tones";
import { TenantTenancyStatusLabel } from "@/constants/tenancies";
import { Route } from "@/constants/web-routes";
import { formatDate } from "@/utils/format-date";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

import MyTenancyCard, { periodText, placeName } from "./my-tenancy-card";

type MyTenanciesProp = Readonly<{ showHistory: boolean }>;

export default async function MyTenancies({ showHistory }: MyTenanciesProp) {
  const { data, error } = await handleGetMyTenancies();
  if (error) {
    return (
      <p role="alert" className="text-error">
        {error.message}
      </p>
    );
  }

  const current = data.filter((tenancy) => tenancy.is_current);
  const history = data.filter((tenancy) => !tenancy.is_current);

  return (
    <>
      <section aria-labelledby="current-heading">
        <h2 id="current-heading" className="text-section">
          Current tenancies
        </h2>
        {current.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-default bg-subtle p-4 sm:p-6">
            <p className="font-medium">No current tenancy yet</p>
            <p className="mt-1 text-sm text-fg-secondary">
              When a landlord adds you to a tenancy it shows up here.
            </p>
            <ButtonLink href={Route.listings} className="mt-4 max-sm:w-full">
              Browse rentals
            </ButtonLink>
          </div>
        ) : (
          <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {current.map((tenancy) => (
              <li key={tenancy.id} className="min-w-0">
                <MyTenancyCard tenancy={tenancy} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {showHistory && history.length > 0 && (
        <section
          aria-labelledby="history-heading"
          className="mt-8 sm:mt-10"
        >
          <h2 id="history-heading" className="text-section">
            Rental history
          </h2>
          <ul className="mt-3 divide-y divide-default overflow-hidden rounded-xl border border-default">
            {history.map((tenancy) => (
              <li key={tenancy.id}>
                <Link
                  href={Route.tenant.tenancy(tenancy.id)}
                  className="group flex items-center gap-3 p-4 transition-colors hover:bg-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-border motion-reduce:transition-none"
                >
                  <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <span className="min-w-0 wrap-anywhere">
                      <span className="block font-medium group-hover:text-fg-brand">
                        {placeName(tenancy)}, {tenancy.unit.name}
                      </span>
                      <span className="mt-1 block text-body-sm text-fg-secondary">
                        {periodText(tenancy)}
                        {tenancy.left_at &&
                          ` · you left ${formatDate(tenancy.left_at)}`}
                      </span>
                    </span>
                    <StatusBadge tone={toneFor(TenancyStatusTone, tenancy.status)}>
                      {TenantTenancyStatusLabel[tenancy.status]}
                    </StatusBadge>
                  </span>
                  <ChevronRight aria-hidden className="size-4 shrink-0 text-fg-tertiary" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
