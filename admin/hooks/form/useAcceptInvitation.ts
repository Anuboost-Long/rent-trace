"use client";
import {
  handleAcceptInvitation,
  handleDeclineInvitation,
} from "@/api/services/tenancies/serve-action";
import useApiError from "@/hooks/useApiError";
import type { AcceptedInvitation } from "@/types/tenancies/models";
import { toast } from "@/utils/toast";
import { useState } from "react";

const useAcceptInvitation = (token: string) => {
  const [pending, setPending] = useState(false);
  const [error, setError] = useApiError();
  const [accepted, setAccepted] = useState<AcceptedInvitation | null>(null);
  const [confirmingDecline, setConfirmingDecline] = useState(false);
  const [declined, setDeclined] = useState(false);

  const accept = async () => {
    setPending(true);
    setError(null);
    const result = await handleAcceptInvitation(token);
    setPending(false);
    setError(result.error);
    setAccepted(result.data);
    if (result.data) toast.success("Invitation accepted");
  };

  const decline = async () => {
    setPending(true);
    setError(null);
    const result = await handleDeclineInvitation(token);
    setPending(false);
    setError(result.error);
    if (!result.data) return;
    setConfirmingDecline(false);
    setDeclined(true);
    toast.success("Invitation declined");
  };

  return {
    pending,
    error,
    accepted,
    accept,
    declined,
    decline,
    confirmingDecline,
    setConfirmingDecline,
  };
};

export default useAcceptInvitation;
