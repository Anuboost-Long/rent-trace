"use client";
import TextArea from "@/components/common/inputs/text-area-input";
import ConfirmDialog from "@/components/common/modal/confirm-dialog";
import type { ApiFailure } from "@/types/api/common";
import { useState } from "react";

type AskInformationDialogProp = Readonly<{
  title: string;
  pending: boolean;
  error: ApiFailure | null;
  onConfirm: (reason: string) => void;
  onCancel: () => void;
}>;

export default function AskInformationDialog({
  title,
  pending,
  error,
  onConfirm,
  onCancel,
}: AskInformationDialogProp) {
  const [reason, setReason] = useState("");

  return (
    <ConfirmDialog
      open
      title={`Ask for more information about ${title}?`}
      message="The tenant sees your question and can reply with a message and photos. You can approve or reject once they have."
      confirmLabel="Send question"
      pending={pending}
      confirmDisabled={reason.trim() === ""}
      error={error?.message}
      onConfirm={() => onConfirm(reason.trim())}
      onCancel={onCancel}
    >
      <TextArea
        label="What do you need to know?"
        name="reason"
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        required
      />
    </ConfirmDialog>
  );
}
