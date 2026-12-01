import { EndPoints } from "@/api/api-config";
import { ACCESS_COOKIE } from "@/api/services/auth/session-cookies";
import { cookies } from "next/headers";
import { failedFileStatus } from "@/utils/file-route-status";

const NUMERIC = /^\d+$/;
const AUDIENCES = ["tenant", "landlord", "admin"] as const;

export async function GET(
  request: Request,
  { params }: RouteContext<"/document-files/[audience]/[fileId]">,
) {
  const { audience, fileId } = await params;
  const tenancyId = new URL(request.url).searchParams.get("tenancy") ?? "0";
  const known = AUDIENCES.find((name) => name === audience);
  if (!known || ![fileId, tenancyId].every((part) => NUMERIC.test(part))) {
    return new Response(null, { status: 404 });
  }
  const accessToken = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!accessToken) return new Response(null, { status: 401 });

  const upstream = await fetch(
    EndPoints.documents[known].file(tenancyId, fileId),
    {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "X-API-Key": process.env.API_KEY ?? "",
      },
    },
  ).catch(() => null);
  if (!upstream?.ok || !upstream.body) {
    return new Response(null, { status: failedFileStatus(upstream?.status) });
  }

  return new Response(upstream.body, {
    headers: {
      "Content-Type":
        upstream.headers.get("content-type") ?? "application/octet-stream",
      "Content-Disposition":
        upstream.headers.get("content-disposition") ?? "inline",
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
