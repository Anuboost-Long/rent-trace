import { handleGetOverview } from "@/api/services/overview/serve-action";
import Section from "@/components/common/section";
import { Route } from "@/constants/web-routes";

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
            label: "Maintenance issues reported",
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
      label: "suspended accounts",
      value: people?.suspended ?? 0,
      href: `${Route.admin.users}?status=SUSPENDED`,
    },
    { label: "active bans", value: active_bans ?? 0, href: Route.admin.bans },
    {
      label: "invitations waiting",
      value: tenancies?.pending_invitations ?? 0,
      href: Route.admin.tenancies,
    },
    {
      label: "tenancies ending within 60 days",
      value: tenancies?.ending_soon ?? 0,
      href: Route.admin.tenancies,
    },
  ].filter((flag) => flag.value > 0);

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
      {queues.length > 0 && (
        <div className="xl:col-start-1 xl:row-start-1">
          <QueueList queues={queues} />
        </div>
      )}
      {activity && (
        <div className="order-last xl:order-none xl:col-start-2 xl:row-start-1">
          <RecentActions activity={activity} />
        </div>
      )}

      {kpis.length > 0 && (
        <div className="xl:col-span-2">
          <Section
            title="The last four weeks"
            hint="Each figure is the last four weeks, and the change is against the four weeks before."
            flush
          >
            <KpiStrip items={kpis} />
            <p className="mt-3 text-body-sm text-fg-secondary">
              {flags.length === 0
                ? "No suspended accounts, active bans, waiting invitations or tenancies ending soon."
                : "Also needs a look: " +
                  flags
                    .map((flag) => `${flag.value} ${flag.label}`)
                    .join(", ") +
                  "."}
            </p>
          </Section>
        </div>
      )}

      {weekly && series.length > 0 && (
        <div className="xl:col-start-1">
          <Section
            title="Week by week"
            hint="Twelve weeks, Monday to Sunday."
            flush
          >
            <div className="rounded-xl border border-default bg-background p-4 sm:p-5">
              <TrendChart weeks={weekly.week_starts} series={series} />
            </div>
          </Section>
        </div>
      )}
      {(tenancies || maintenance) && (
        <div className="xl:col-start-2">
          <StatusSplit
            tenancies={tenancies?.by_status ?? null}
            issues={maintenance?.by_status ?? null}
          />
        </div>
      )}
    </div>
  );
}
