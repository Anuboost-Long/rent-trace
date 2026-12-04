"use client";
import {
  handleAddEvidencePhoto,
  handleAnswerEvidence,
  handleEscalateEvidence,
  handleAnswerAdminQuestion,
  handleRequestInformation,
  handleRespondToInformation,
  handleSubmitEvidence,
  handleWithdrawEvidence,
} from "@/api/services/evidence/serve-action";
import useApiError from "@/hooks/useApiError";
import type { ActionResult } from "@/types/api/common";
import type { EvidenceBody, EvidenceReply } from "@/types/evidence/models";
import { toast } from "@/utils/toast";
import { useRouter } from "next/navigation";
import { useState } from "react";

const useEvidenceActions = (asAdmin = false) => {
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
    submit: async (tenancyId: number, body: EvidenceBody, photos: File[]) => {
      setPending(true);
      setError(null);
      const { data, error: submitError } = await handleSubmitEvidence(
        tenancyId,
        body,
      );
      let failure = submitError;
      if (data) {
        for (const photo of photos) {
          const added = await handleAddEvidencePhoto(tenancyId, data.id, photo);
          if (added.error) {
            failure = added.error;
            break;
          }
        }
      }
      setPending(false);
      setError(failure);
      if (data) {
        toast.success(
          failure
            ? "Report sent, but a photo could not be added"
            : "Report sent",
        );
        router.refresh();
      }
      return data !== null;
    },
    respond: async (
      tenancyId: number,
      id: number,
      body: EvidenceReply,
      photos: File[],
    ) => {
      setPending(true);
      setError(null);
      for (const photo of photos) {
        const added = await handleAddEvidencePhoto(tenancyId, id, photo);
        if (added.error) {
          setPending(false);
          setError(added.error);
          return false;
        }
      }
      return run(
        handleRespondToInformation(tenancyId, id, body, asAdmin),
        "Reply sent",
      );
    },
    askForInformation: (id: number, reason: string) =>
      run(
        handleRequestInformation(id, reason, crypto.randomUUID(), asAdmin),
        "Question sent to the tenant",
      ),
    answerAdmin: (id: number, message: string) =>
      run(handleAnswerAdminQuestion(id, message), "Reply sent to the admin"),
    withdraw: (tenancyId: number, id: number) =>
      run(handleWithdrawEvidence(tenancyId, id, asAdmin), "Report withdrawn"),
    escalate: (id: number, reason: string, tenancyId?: number) =>
      run(
        handleEscalateEvidence(id, reason, tenancyId),
        "Sent to an admin to decide",
      ),
    approve: (id: number) =>
      run(
        handleAnswerEvidence(
          id,
          "approve",
          crypto.randomUUID(),
          undefined,
          asAdmin,
        ),
        "Report approved",
      ),
    reject: (id: number, reason: string) =>
      run(
        handleAnswerEvidence(
          id,
          "reject",
          crypto.randomUUID(),
          reason,
          asAdmin,
        ),
        "Report rejected",
      ),
  };
};

export default useEvidenceActions;
