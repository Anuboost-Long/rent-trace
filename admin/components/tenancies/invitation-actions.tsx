"use client";
import {
  handleAcceptInvitationById,
  handleDeclineInvitationById,
} from "@/api/services/tenancies/serve-action";
import Button from "@/components/common/button";
import ConfirmDialog from "@/components/common/modal/confirm-dialog";
import type { ApiFailure } from "@/types/api/common";
import { toast } from "@/utils/toast";
import { useRouter } from "next/navigation";
import { useState } from "react";

type InvitationActionsProp = Readonly<{
  invitationId: number;
  canAccept: boolean;
}>;

export default function InvitationActions({
  invitationId,
  canAccept,
}: InvitationActionsProp) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<ApiFailure | null>(null);
  const [confirmingDecline, setConfirmingDecline] = useState(false);

  const answer = async (
    send: typeof handleAcceptInvitationById,
    done: string,
  ) => {
    setPending(true);
    setError(null);
    const { error } = await send(invitationId);
    setPending(false);
    setError(error);
    if (error) return toast.error(error.message);
    toast.success(done);
    setConfirmingDecline(false);
    router.refresh();
  };

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <div className="flex flex-wrap gap-3">
        {canAccept && (
          <Button
            onClick={() =>
              answer(handleAcceptInvitationById, "Invitation accepted")
            }
            pending={pending}
          >
            {pending ? "Working…" : "Accept invitation"}
          </Button>
        )}
        <Button variant="quiet" onClick={() => setConfirmingDecline(true)}>
          {canAccept ? "Decline" : "Decline instead"}
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-error">
          {error.message}
        </p>
      )}
      <ConfirmDialog
        open={confirmingDecline}
        title="Decline this invitation?"
        message="Whoever sent it is told you said no. They can invite you again."
        confirmLabel="Decline"
        pending={pending}
        error={error?.message}
        onConfirm={() =>
          answer(handleDeclineInvitationById, "Invitation declined")
        }
        onCancel={() => setConfirmingDecline(false)}
      />
    </div>
  );
}
