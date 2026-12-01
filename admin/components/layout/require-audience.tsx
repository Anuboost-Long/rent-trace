import { isMemberOf, type Audience } from "@/constants/navigation";
import { Route } from "@/constants/web-routes";
import { getMe } from "@/utils/viewer";
import { redirect } from "next/navigation";
import { SESSION_ENDED_URL } from "@/constants/security";
import ServiceUnavailable from "@/components/layout/service-unavailable";

type RequireAudienceProp = Readonly<{
  audience: Audience;
  children: React.ReactNode;
}>;

export default async function RequireAudience({
  audience,
  children,
}: RequireAudienceProp) {
  const { data: user, error } = await getMe();
  if (error) return <ServiceUnavailable message={error.message} />;
  if (!user) redirect(SESSION_ENDED_URL);
  if (!isMemberOf(audience, user)) redirect(Route.home);
  return children;
}
