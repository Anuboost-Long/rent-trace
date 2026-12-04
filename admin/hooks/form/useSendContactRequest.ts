"use client";
import { handleSendContactRequest } from "@/api/services/contact-requests/serve-action";
import useApiError from "@/hooks/useApiError";
import useRefresh from "@/hooks/useRefresh";
import type { SendContactRequestBody } from "@/types/contact-requests/models";
import { toast } from "@/utils/toast";
import { useState } from "react";

const useSendContactRequest = () => {
  const { refreshing, refresh } = useRefresh();
  const [sending, setSending] = useState(false);
  const [error, setError] = useApiError();

  const send = async (body: SendContactRequestBody) => {
    setSending(true);
    setError(null);
    const { error } = await handleSendContactRequest(body);
    setSending(false);
    setError(error);
    if (!error) {
      toast.success("Request sent");
      refresh();
    }
  };

  return { pending: sending || refreshing, error, send };
};

export default useSendContactRequest;
