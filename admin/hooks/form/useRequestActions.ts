"use client";
import {
  handleAskCorrection,
  handleWithdrawCorrection,
} from "@/api/services/corrections/serve-action";
import {
  handleAskRemoval,
  handleWithdrawRemoval,
} from "@/api/services/removals/serve-action";
import useApiError from "@/hooks/useApiError";
import type { ActionResult } from "@/types/api/common";
import type { CorrectionBody } from "@/types/corrections/models";
import type { RemovalBody } from "@/types/removals/models";
import { toast } from "@/utils/toast";
import { useRouter } from "next/navigation";
import { useState } from "react";

const useRequestActions = (tenancyId?: number, asAdmin = false) => {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useApiError();

  const run = async (request: Promise<ActionResult<unknown>>, done: string) => {
    setPending(true);
    setError(null);
    const { error } = await request;
    setPending(false);
    setError(error);
    if (!error) {
      toast.success(done);
      router.refresh();
    }
    return !error;
  };

  return {
    pending,
    error,
    clearError: () => setError(null),
    askCorrection: (body: CorrectionBody) =>
      run(
        handleAskCorrection(body, tenancyId, asAdmin),
        "Correction request sent",
      ),
    askRemoval: (body: RemovalBody) =>
      run(handleAskRemoval(body, tenancyId, asAdmin), "Removal request sent"),
    withdrawCorrection: (id: number) =>
      run(
        handleWithdrawCorrection(id, tenancyId, asAdmin),
        "Correction request withdrawn",
      ),
    withdrawRemoval: (id: number) =>
      run(
        handleWithdrawRemoval(id, tenancyId, asAdmin),
        "Removal request withdrawn",
      ),
  };
};

export default useRequestActions;
