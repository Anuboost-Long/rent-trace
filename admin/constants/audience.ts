import type { User } from "@/types/auth/models";
import { rememberReturnPath, takeReturnPath } from "@/utils/return-path";

import { Route } from "./web-routes";

export type Audience = "tenant" | "landlord" | "admin";

const AUDIENCES: Audience[] = ["admin", "landlord", "tenant"];

type Member = Pick<User, "roles" | "is_admin">;

export const isMemberOf = (audience: Audience, member: Member) =>
  audience === "admin"
    ? member.is_admin
    : member.roles.includes(audience.toUpperCase());

export const audienceFor = (member: Member) =>
  AUDIENCES.find((audience) => isMemberOf(audience, member));

export const AUDIENCE_LABEL: Record<Audience, string> = {
  admin: "Admin",
  landlord: "Landlord",
  tenant: "Tenant",
};

export const homePathFor = (member: Member) => {
  const audience = audienceFor(member);
  return audience ? `/${audience}` : Route.auth.onboarding;
};

export const landingPathFor = (member: Member, redirectTo?: string) => {
  const stored = takeReturnPath();
  const back = redirectTo ?? stored;
  const home = homePathFor(member);
  if (!back) return home;
  if (home !== Route.auth.onboarding) return back;
  rememberReturnPath(back);
  return home;
};

// Account settings stay inside the person's own layout: tenants have theirs in the
// tenant area, everyone else uses the sidebar shell's page.
export const accountPathFor = (member: Member) =>
  audienceFor(member) === "tenant" ? Route.tenant.account : Route.account;
