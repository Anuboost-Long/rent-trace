"use client";
import TextArea from "@/components/common/inputs/text-area-input";
import ConfirmDialog from "@/components/common/modal/confirm-dialog";
import type { ApiFailure } from "@/types/api/common";
import type { ConditionEvidence } from "@/types/evidence/models";
import { useState } from "react";

type AnswerAdminDialogProp = Readonly<{
  report: ConditionEvidence;
  pending: boolean;
  error: ApiFailure | null;
  onSend: (message: string) => void;
  onCancel: () => void;
}>;

export default function AnswerAdminDialog({
  report,
  pending,
  error,
  onSend,
  onCancel,
}: AnswerAdminDialogProp) {
  const [message, setMessage] = useState("");

  return (
    <ConfirmDialog
      open
      title={`Reply to the admin about ${report.title}`}
      message={
        report.information_request ?? "An admin asked for more information."
      }
      confirmLabel="Send reply"
      pending={pending}
      confirmDisabled={message.trim() === ""}
      error={error?.message}
      onConfirm={() => onSend(message.trim())}
      onCancel={onCancel}
    >
      <TextArea
        label="Your reply"
        name="message"
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        required
      />
    </ConfirmDialog>
  );
}
