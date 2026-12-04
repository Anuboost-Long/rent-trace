"use client";
import TextArea from "@/components/common/inputs/text-area-input";
import TextInput from "@/components/common/inputs/text-input";
import ConfirmDialog from "@/components/common/modal/confirm-dialog";
import type { ApiFailure } from "@/types/api/common";
import type { ConditionEvidence, EvidenceReply } from "@/types/evidence/models";
import { useState } from "react";

import PhotoPicker from "./photo-picker";

type ReplyDialogProp = Readonly<{
  report: ConditionEvidence;
  canAddPhotos?: boolean;
  pending: boolean;
  error: ApiFailure | null;
  onSend: (body: EvidenceReply, photos: File[]) => void;
  onCancel: () => void;
}>;

export default function ReplyDialog({
  report,
  canAddPhotos = true,
  pending,
  error,
  onSend,
  onCancel,
}: ReplyDialogProp) {
  const [message, setMessage] = useState("");
  const [title, setTitle] = useState(report.title);
  const [description, setDescription] = useState(report.description ?? "");
  const [photos, setPhotos] = useState<File[]>([]);
  const fields = error?.fields ?? {};

  return (
    <ConfirmDialog
      open
      title={
        report.escalated_at
          ? `Reply to the admin about ${report.title}`
          : `Reply about ${report.title}`
      }
      message={report.information_request ?? "More information was asked for."}
      confirmLabel="Send reply"
      pending={pending}
      confirmDisabled={message.trim() === ""}
      error={
        error && Object.keys(fields).length === 0 ? error.message : undefined
      }
      onConfirm={() =>
        onSend(
          {
            message: message.trim(),
            ...(title.trim() === report.title ? {} : { title: title.trim() }),
            ...(description.trim() === (report.description ?? "")
              ? {}
              : { description: description.trim() }),
          },
          photos,
        )
      }
      onCancel={onCancel}
    >
      <div className="space-y-4">
        <TextArea
          label="Your reply"
          name="message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          error={fields.message}
          required
        />
        <TextInput
          label="What it is"
          name="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          error={fields.title}
        />
        <TextArea
          label="What you saw"
          name="description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          error={fields.description}
        />
        {canAddPhotos && <PhotoPicker photos={photos} onChange={setPhotos} />}
      </div>
    </ConfirmDialog>
  );
}
