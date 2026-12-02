"use client";
import { handleSendContactRequest } from "@/api/services/contact-requests/serve-action";
import useApiError from "@/hooks/useApiError";
import type { SendContactRequestBody } from "@/types/contact-requests/models";
import { toast } from "@/utils/toast";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

const useSendContactRequest = () => {
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const [error, setError] = useApiError();

  const send = async (body: SendContactRequestBody) => {
    setSending(true);
    setError(null);
    const { error } = await handleSendContactRequest(body);
    setSending(false);
    setError(error);
    if (!error) {
      toast.success("Request sent");
      startRefresh(() => router.refresh());
    }
  };

  return { pending: sending || refreshing, error, send };
};

export default useSendContactRequest;
