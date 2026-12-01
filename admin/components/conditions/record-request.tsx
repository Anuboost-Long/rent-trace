"use client";
import Button from "@/components/common/button";
import TextArea from "@/components/common/inputs/text-area-input";
import ConfirmDialog from "@/components/common/modal/confirm-dialog";
import useRecordRequests from "@/hooks/form/useRecordRequests";
import type { Correction } from "@/types/corrections/models";
import type { Removal } from "@/types/removals/models";
import { useState } from "react";

type RecordRequestProp = Readonly<
  {
    tenancyId: number;
    recordId: number;
    recordTitle: string;
    canAsk: boolean;
  } & (
    | {
        kind: "correction";
        currentText: string | null;
        latest: Correction | undefined;
      }
    | { kind: "removal"; latest: Removal | undefined }
  )
>;

const COPY = {
  correction: {
    ask: "Ask for a correction",
    waiting: "Correction requested · waiting for an admin",
    approved: "An admin approved your correction.",
    rejected: "An admin turned down your correction.",
    sent: "Ask an admin to correct this note?",
    message:
      "Your landlord's note stays as it is until an admin decides. Say what is wrong and what it should say.",
    confirm: "Send to an admin",
  },
  removal: {
    ask: "Ask to remove",
    waiting: "Removal requested · waiting for an admin",
    approved: "An admin removed this report.",
    rejected: "An admin kept this report. It stays visible.",
    sent: "Ask an admin to remove this report?",
    message:
      "It stays visible until an admin decides. Say why it should be removed.",
    confirm: "Send to an admin",
  },
} as const;

/**
 * A tenant's request about one condition record: correct a note the landlord shared, or remove a
 * report they made. Shows the waiting state with Withdraw, or the admin's outcome and reason.
 */
export default function RecordRequest(props: RecordRequestProp) {
  const { tenancyId, recordId, recordTitle, canAsk, kind, latest } = props;
  const copy = COPY[kind];
  const requests = useRecordRequests(tenancyId);
  const [open, setOpen] = useState(false);
  const [wrong, setWrong] = useState("");
  const [replacement, setReplacement] = useState(
    props.kind === "correction" ? (props.currentText ?? "") : "",
  );
  const [why, setWhy] = useState("");

  const waiting = latest?.status === "PENDING_REVIEW";
  const decided =
    latest?.status === "APPROVED" || latest?.status === "REJECTED";
  const close = () => {
    setOpen(false);
    requests.clearError();
  };

  const send = async (reason: string) => {
    const ok =
      kind === "correction"
        ? await requests.requestCorrection({
            record_id: recordId,
            what_is_incorrect: wrong.trim(),
            proposed_replacement: replacement.trim(),
            why_change_needed: why.trim(),
          })
        : await requests.requestRemoval(recordId, reason.trim());
    if (ok) setOpen(false);
  };

  const withdraw = () =>
    latest &&
    void (kind === "correction"
      ? requests.withdrawCorrection(latest.id)
      : requests.withdrawRemoval(latest.id));

  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-body-sm">
      {waiting && (
        <>
          <span className="font-medium text-warning">{copy.waiting}</span>
          <Button
            variant="quiet"
            size="sm"
            disabled={requests.pending}
            onClick={withdraw}
          >
            Withdraw request
          </Button>
        </>
      )}
      {decided && (
        <span className="min-w-0 text-fg-secondary">
          {latest.status === "APPROVED" ? copy.approved : copy.rejected}
          {latest.admin_reason && (
            <> Admin&apos;s reason: {latest.admin_reason}</>
          )}
        </span>
      )}
      {!waiting &&
        canAsk &&
        !(kind === "removal" && latest?.status === "APPROVED") && (
          <Button variant="quiet" size="sm" onClick={() => setOpen(true)}>
            {copy.ask}
          </Button>
        )}
      {open && (
        <ConfirmDialog
          open
          title={copy.sent}
          message={`${recordTitle}. ${copy.message}`}
          confirmLabel={copy.confirm}
          pending={requests.pending}
          error={requests.error?.message}
          reasonLabel={
            kind === "removal" ? "Why it should be removed" : undefined
          }
          confirmDisabled={
            kind === "correction" &&
            (!wrong.trim() || !replacement.trim() || !why.trim())
          }
          onConfirm={(reason) => void send(reason)}
          onCancel={close}
        >
          {kind === "correction" && (
            <div className="space-y-4">
              <TextArea
                name="what_is_incorrect"
                label="What is wrong with the note"
                value={wrong}
                onChange={(event) => setWrong(event.target.value)}
                error={requests.error?.fields.what_is_incorrect}
              />
              <TextArea
                name="proposed_replacement"
                label="What it should say"
                value={replacement}
                onChange={(event) => setReplacement(event.target.value)}
                error={requests.error?.fields.proposed_replacement}
              />
              <TextArea
                name="why_change_needed"
                label="Why it matters"
                value={why}
                onChange={(event) => setWhy(event.target.value)}
                error={requests.error?.fields.why_change_needed}
              />
            </div>
          )}
        </ConfirmDialog>
      )}
    </div>
  );
}
