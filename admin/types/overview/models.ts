import type { UserBrief } from "@/types/access/models";
import type { IssueStatus } from "@/types/maintenance/models";
import type { TenancyStatus } from "@/types/tenancies/models";

export type ActivityEntry = {
  action: string;
  person: UserBrief;
  by: UserBrief | null;
  at: string;
};

export type Overview = {
  people: { users: number; suspended: number } | null;
  properties: { properties: number; units: number } | null;
  tenancies: {
    by_status: Record<TenancyStatus, number>;
    ending_soon: number;
    pending_invitations: number;
    expired_invitations: number;
  } | null;
  active_bans: number | null;
  activity: ActivityEntry[] | null;
  maintenance: { by_status: Record<IssueStatus, number> } | null;
  contact_requests: number | null;
  weekly: WeeklyFigures | null;
};

export type WeeklyFigures = {
  week_starts: string[];
  accounts: number[] | null;
  tenancies: number[] | null;
  issues: number[] | null;
  cases: number[] | null;
};
