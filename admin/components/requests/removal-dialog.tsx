"use client";
import CheckInput from "@/components/common/inputs/check-input";
import TextArea from "@/components/common/inputs/text-area-input";
import ConfirmDialog from "@/components/common/modal/confirm-dialog";
import type { ApiFailure } from "@/types/api/common";
import type { RemovalBody } from "@/types/removals/models";
import { useState } from "react";

type RemovalDialogProp = Readonly<{
  recordId: number;
  title: string;
  pending: boolean;
  error: ApiFailure | null;
  onSend: (body: RemovalBody) => void;
  onCancel: () => void;
}>;

export default function RemovalDialog({
  recordId,
  title,
  pending,
  error,
  onSend,
  onCancel,
}: RemovalDialogProp) {
  const [reason, setReason] = useState("");
  const [withRelated, setWithRelated] = useState(true);
  const fields = error?.fields ?? {};

  return (
    <ConfirmDialog
      open
      title={`Ask to remove ${title}`}
      message="An admin decides. If they approve, it is hidden from reports and lists. Nothing is permanently deleted."
      confirmLabel="Send request"
      pending={pending}
      confirmDisabled={reason.trim() === ""}
      error={
        error && Object.keys(fields).length === 0 ? error.message : undefined
      }
      onConfirm={() =>
        onSend({
          record_ids: [recordId],
          reason: reason.trim(),
          include_descendants: withRelated,
        })
      }
      onCancel={onCancel}
    >
      <div className="space-y-4">
        <TextArea
          label="Why it should be removed"
          name="reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          error={fields.reason}
          required
        />
        <CheckInput
          label="Also hide related notes and photos"
          name="include_descendants"
          checked={withRelated}
          onChange={(event) => setWithRelated(event.target.checked)}
        />
      </div>
    </ConfirmDialog>
  );
}
