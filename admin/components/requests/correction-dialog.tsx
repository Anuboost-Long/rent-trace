"use client";
import TextArea from "@/components/common/inputs/text-area-input";
import ConfirmDialog from "@/components/common/modal/confirm-dialog";
import type { ApiFailure } from "@/types/api/common";
import type { CorrectionBody } from "@/types/corrections/models";
import { useState } from "react";

type CorrectionDialogProp = Readonly<{
  recordId: number;
  title: string;
  description: string | null;
  pending: boolean;
  error: ApiFailure | null;
  onSend: (body: CorrectionBody) => void;
  onCancel: () => void;
}>;

export default function CorrectionDialog({
  recordId,
  title,
  description,
  pending,
  error,
  onSend,
  onCancel,
}: CorrectionDialogProp) {
  const [incorrect, setIncorrect] = useState("");
  const [replacement, setReplacement] = useState(description ?? "");
  const [why, setWhy] = useState("");
  const fields = error?.fields ?? {};

  return (
    <ConfirmDialog
      open
      title={`Ask for a correction to ${title}`}
      message="An admin decides. The note only changes if they approve."
      confirmLabel="Send request"
      pending={pending}
      confirmDisabled={
        incorrect.trim() === "" ||
        replacement.trim() === "" ||
        why.trim() === ""
      }
      error={
        error && Object.keys(fields).length === 0 ? error.message : undefined
      }
      onConfirm={() =>
        onSend({
          record_id: recordId,
          what_is_incorrect: incorrect.trim(),
          proposed_replacement: replacement.trim(),
          why_change_needed: why.trim(),
        })
      }
      onCancel={onCancel}
    >
      <div className="space-y-4">
        <TextArea
          label="What is incorrect"
          name="what_is_incorrect"
          value={incorrect}
          onChange={(event) => setIncorrect(event.target.value)}
          error={fields.what_is_incorrect}
          required
        />
        <TextArea
          label="Corrected wording"
          name="proposed_replacement"
          value={replacement}
          onChange={(event) => setReplacement(event.target.value)}
          error={fields.proposed_replacement}
          required
        />
        <TextArea
          label="Why it needs changing"
          name="why_change_needed"
          value={why}
          onChange={(event) => setWhy(event.target.value)}
          error={fields.why_change_needed}
          required
        />
      </div>
    </ConfirmDialog>
  );
}
