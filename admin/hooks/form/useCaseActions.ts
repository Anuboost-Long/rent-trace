"use client";
import { handleDecideCase } from "@/api/services/evidence/serve-action";
import useApiError from "@/hooks/useApiError";
import { toast } from "@/utils/toast";
import { useRouter } from "next/navigation";
import { useState } from "react";

const DONE = {
  approve: "Report approved",
  reject: "Report rejected",
  "request-information": "Question sent",
};

const useCaseActions = () => {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useApiError();

  const decide = async (
    id: number,
    action: "approve" | "reject" | "request-information",
    reason: string,
  ) => {
    setPending(true);
    setError(null);
    const { error } = await handleDecideCase(
      id,
      action,
      crypto.randomUUID(),
      reason,
    );
    setPending(false);
    setError(error);
    if (!error) {
      toast.success(DONE[action]);
      router.refresh();
    }
    return !error;
  };

  return { pending, error, clearError: () => setError(null), decide };
};

export default useCaseActions;
