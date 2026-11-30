"use client";
import { handleCompleteOnboarding } from "@/api/services/auth/serve-action";
import { landingPathFor } from "@/constants/audience";
import useApiError from "@/hooks/useApiError";
import type { OnboardingBody } from "@/types/auth/models";
import { useRouter } from "next/navigation";
import { useState } from "react";

const useOnboarding = () => {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useApiError();

  const complete = async (body: OnboardingBody) => {
    setPending(true);
    setError(null);
    const { data, error } = await handleCompleteOnboarding(body);
    setPending(false);
    setError(error);
    if (data) router.replace(landingPathFor(data));
  };

  return { pending, error, complete };
};

export default useOnboarding;
