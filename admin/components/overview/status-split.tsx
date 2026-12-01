import SegmentedBar from "@/components/charts/segmented-bar";
import Section from "@/components/common/section";
import { IssueStatusLabel } from "@/constants/maintenance";
import { TenancyStatusLabel } from "@/constants/tenancies";
import { Route } from "@/constants/web-routes";
import type { Overview } from "@/types/overview/models";
import Link from "next/link";

const TENANCY_ORDER = [
  "ACTIVE",
  "PENDING",
  "DRAFT",
  "ENDED",
  "CANCELLED",
] as const;
const ISSUE_ORDER = [
  "REPORTED",
  "ACKNOWLEDGED",
  "IN_PROGRESS",
  "CLOSED",
] as const;

type StatusSplitProp = Readonly<{
  tenancies: NonNullable<Overview["tenancies"]>["by_status"] | null;
  issues: NonNullable<Overview["maintenance"]>["by_status"] | null;
  tenanciesHref?: string;
  issuesHref?: string;
}>;

function Block({
  title,
  href,
  children,
}: Readonly<{ title: string; href: string; children: React.ReactNode }>) {
  return (
    <div className="p-5">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h3 className="font-medium">{title}</h3>
        <Link
          href={href}
          className="text-body-sm font-semibold text-fg-brand hover:underline"
        >
          See all
        </Link>
      </div>
      {children}
    </div>
  );
}

export default function StatusSplit({
  tenancies,
  issues,
  tenanciesHref = Route.admin.tenancies,
  issuesHref = Route.admin.maintenance,
}: StatusSplitProp) {
  return (
    <Section title="Where things stand" flush>
      <div className="divide-y divide-default overflow-hidden rounded-xl border border-default bg-background">
        {tenancies && (
          <Block title="Tenancies" href={tenanciesHref}>
            <SegmentedBar
              name="Tenancies by status"
              parts={TENANCY_ORDER.map((status) => ({
                key: status,
                label: TenancyStatusLabel[status],
                value: tenancies[status],
              }))}
            />
          </Block>
        )}
        {issues && (
          <Block title="Maintenance issues" href={issuesHref}>
            <SegmentedBar
              name="Maintenance issues by status"
              parts={ISSUE_ORDER.map((status) => ({
                key: status,
                label: IssueStatusLabel[status],
                value: issues[status],
              }))}
            />
          </Block>
        )}
      </div>
    </Section>
  );
}
