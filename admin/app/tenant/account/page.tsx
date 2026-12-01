import AccountSettings from "@/components/account/account-settings";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Account · RentTrace" };

export default function Page() {
  return <AccountSettings />;
}
