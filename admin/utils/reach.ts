import type { ApiFailure } from "@/types/api/common";

/** What a form shows when a request never came back: it may or may not have been saved. */
export const NETWORK_FAILURE: ApiFailure = {
  status: 0,
  message:
    "We couldn't reach RentTrace, so we don't know whether that was saved. Refresh the page to check before trying again.",
  fields: {},
  is_unauth: false,
};

// Next.js signals redirects and not-found pages by throwing errors with these digests; they must
// keep travelling up so the framework can act on them.
const isNextSignal = (error: unknown) =>
  typeof error === "object" &&
  error !== null &&
  typeof (error as { digest?: unknown }).digest === "string" &&
  /^NEXT_/.test((error as { digest: string }).digest);

/**
 * Await a server action from a client component. If the request fails on the way (offline, the
 * connection dropped, the server restarted), resolve to the usual `{ data: null, error }` shape
 * instead of rejecting, so the form leaves its pending state and tells the person what happened.
 */
export async function reach<R extends { error: unknown }>(
  call: Promise<R>,
): Promise<R> {
  try {
    return await call;
  } catch (error) {
    if (isNextSignal(error)) throw error;
    return { data: null, error: NETWORK_FAILURE } as unknown as R;
  }
}
