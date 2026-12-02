import AccountSettings from "@/components/account/account-settings";
import { audienceFor } from "@/constants/audience";
import { Route } from "@/constants/web-routes";
import { getMe } from "@/utils/viewer";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Account · RentTrace" };

export default async function AccountPage() {
  // Tenants keep their own layout: their account settings live at /tenant/account.
  const { data: user } = await getMe();
  if (user && audienceFor(user) === "tenant") redirect(Route.tenant.account);

  return <AccountSettings />;
}
