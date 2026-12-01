"use client";
import {
  handleCancelTenantCorrection,
  handleRequestTenantCorrection,
} from "@/api/services/corrections/serve-action";
import {
  handleCancelTenantRemoval,
  handleRequestTenantRemoval,
} from "@/api/services/removals/serve-action";
import useApiError from "@/hooks/useApiError";
import type { CorrectionBody } from "@/types/corrections/models";
import { reach } from "@/utils/reach";
import { toast } from "@/utils/toast";
import { useRouter } from "next/navigation";
import { useState } from "react";

/** A tenant asks an admin to correct a landlord's note or to remove their own report, or withdraws that. */
const useRecordRequests = (tenancyId: number) => {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useApiError();

  const run = async (
    call: Promise<{ error: Parameters<typeof setError>[0] }>,
    done: string,
  ) => {
    setPending(true);
    setError(null);
    const { error: failure } = await reach(call);
    setPending(false);
    setError(failure);
    if (failure) return false;
    toast.success(done);
    router.refresh();
    return true;
  };

  return {
    pending,
    error,
    clearError: () => setError(null),
    requestCorrection: (body: CorrectionBody) =>
      run(
        handleRequestTenantCorrection(tenancyId, body),
        "Correction sent to an admin",
      ),
    withdrawCorrection: (id: number) =>
      run(handleCancelTenantCorrection(tenancyId, id), "Request withdrawn"),
    requestRemoval: (recordId: number, reason: string) =>
      run(
        handleRequestTenantRemoval(tenancyId, {
          record_ids: [recordId],
          reason,
        }),
        "Removal request sent to an admin",
      ),
    withdrawRemoval: (id: number) =>
      run(handleCancelTenantRemoval(tenancyId, id), "Request withdrawn"),
  };
};

export default useRecordRequests;
