import { handleGetOverview } from "@/api/services/overview/serve-action";
import Section from "@/components/common/section";
import { Route } from "@/constants/web-routes";
import clsx from "clsx";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { getQueues, waitingTotal } from "./admin-queues";
import KpiStrip, { type Kpi } from "./kpi-strip";
import QueueList from "./queue-list";
import RecentActions from "./recent-actions";
import StatusSplit from "./status-split";
import TrendChart, { type TrendSeries } from "./trend-chart";

const OPEN_ISSUE_STATUSES = [
  "REPORTED",
  "ACKNOWLEDGED",
  "IN_PROGRESS",
] as const;

export default async function AdminOverview() {
  const [queues, { data, error }] = await Promise.all([
    getQueues(),
    handleGetOverview("admin"),
  ]);

  if (error) {
    return (
      <p role="alert" className="text-error">
        {error.message}
      </p>
    );
  }

  const { people, tenancies, maintenance, weekly, activity, active_bans } =
    data;
  const openIssues = maintenance
    ? OPEN_ISSUE_STATUSES.reduce(
        (sum, status) => sum + maintenance.by_status[status],
        0,
      )
    : 0;

  const kpis: Kpi[] = [
    ...(weekly?.accounts
      ? [
          {
            label: "New accounts",
            href: Route.admin.users,
            weekly: weekly.accounts,
            upIsGood: true,
            note: people
              ? `${people.users.toLocaleString("en-GB")} accounts in all`
              : "",
          },
        ]
      : []),
    ...(weekly?.tenancies
      ? [
          {
            label: "New tenancies",
            href: Route.admin.tenancies,
            weekly: weekly.tenancies,
            upIsGood: true,
            note: tenancies ? `${tenancies.by_status.ACTIVE} active now` : "",
          },
        ]
      : []),
    ...(weekly?.issues
      ? [
          {
            label: "Issues reported",
            href: Route.admin.maintenance,
            weekly: weekly.issues,
            upIsGood: false,
            note: maintenance ? `${openIssues} still open` : "",
          },
        ]
      : []),
    ...(weekly?.cases
      ? [
          {
            label: "Cases raised",
            href: Route.admin.review_cases,
            weekly: weekly.cases,
            upIsGood: false,
            note: `${waitingTotal(queues)} waiting for a decision`,
          },
        ]
      : []),
  ];

  const series: TrendSeries[] = [
    ["accounts", "New accounts"],
    ["tenancies", "New tenancies"],
    ["issues", "Issues reported"],
    ["cases", "Cases raised"],
  ].flatMap(([key, label]) => {
    const values =
      weekly?.[key as "accounts" | "tenancies" | "issues" | "cases"];
    return values ? [{ key, label, values }] : [];
  });

  const flags = [
    {
      label: "Suspended accounts",
      value: people?.suspended ?? 0,
      href: `${Route.admin.users}?status=SUSPENDED`,
    },
    { label: "Active bans", value: active_bans ?? 0, href: Route.admin.bans },
    {
      label: "Waiting invitations",
      value: tenancies?.pending_invitations ?? 0,
      href: Route.admin.tenancies,
    },
    {
      label: "Tenancies ending within 60 days",
      value: tenancies?.ending_soon ?? 0,
      href: Route.admin.tenancies,
    },
  ].filter((flag) => flag.value > 0);
  const showTrend = weekly && series.length > 0;
  const showSidebar = tenancies || maintenance || activity;

  return (
    <div className="grid min-w-0 gap-8">
      {queues.length > 0 && <QueueList queues={queues} />}
      {kpis.length > 0 && (
        <div className="min-w-0">
          <Section
            title="The last four weeks"
            hint="Each figure is the last four weeks, and the change is against the four weeks before."
            flush
          >
            <KpiStrip items={kpis} />
          </Section>
        </div>
      )}

      {flags.length > 0 && (
        <Section title="Operational alerts" flush>
          <ul className="grid gap-2 sm:grid-cols-2">
            {flags.map(({ label, value, href }) => (
              <li key={label} className="min-w-0">
                <Link
                  href={href}
                  className="flex min-h-11 items-center gap-3 rounded-lg border border-default bg-background px-3 py-2 text-body-sm hover:border-brand-border focus-visible:outline-2 focus-visible:outline-brand-border"
                >
                  <span className="min-w-0 wrap-anywhere">{label}</span>
                  <span className="ml-auto rounded-md bg-subtle px-2 py-0.5 font-semibold tabular-nums">
                    {value}
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className="size-4 shrink-0 text-fg-secondary"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <div
        className={clsx(
          "grid min-w-0 gap-8",
          showTrend && showSidebar &&
            "xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] xl:items-start",
        )}
      >
        {showTrend && (
          <Section
            title="Week by week"
            hint="Twelve weeks, Monday to Sunday."
            flush
          >
            <div className="rounded-xl border border-default bg-background p-4 sm:p-5">
              <TrendChart weeks={weekly.week_starts} series={series} />
            </div>
          </Section>
        )}
        {showSidebar && (
          <div className="grid min-w-0 gap-8">
            {(tenancies || maintenance) && (
              <StatusSplit
                tenancies={tenancies?.by_status ?? null}
                issues={maintenance?.by_status ?? null}
              />
            )}
            {activity && <RecentActions activity={activity} />}
          </div>
        )}
      </div>
    </div>
  );
}
