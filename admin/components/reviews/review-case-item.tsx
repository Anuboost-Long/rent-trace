"use client";
import Button from "@/components/common/button";
import TextArea from "@/components/common/inputs/text-area-input";
import ItemRow from "@/components/common/item-row";
import LocalTime from "@/components/common/local-time";
import ConfirmDialog from "@/components/common/modal/confirm-dialog";
import EvidencePhotos from "@/components/conditions/evidence-photos";
import useCaseActions from "@/hooks/form/useCaseActions";
import type { ReviewCase } from "@/types/evidence/models";
import { useState } from "react";

type Decision = "approve" | "reject" | "request-information";

const OUTCOME: Record<ReviewCase["status"], string> = {
  PENDING_REVIEW: "Waiting for a decision",
  NEEDS_INFORMATION: "Waiting for the tenant or landlord to reply",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

const DIALOG: Record<
  Decision,
  { title: string; message: string; confirm: string }
> = {
  approve: {
    title: "Approve this report?",
    message:
      "It becomes the accepted account of the condition. The tenant and landlord are told, with your reason.",
    confirm: "Approve report",
  },
  reject: {
    title: "Reject this report?",
    message:
      "The record stays as it was. The tenant and landlord are told, with your reason.",
    confirm: "Reject report",
  },
  "request-information": {
    title: "Ask for more information?",
    message:
      "The tenant and the landlord are both asked, and either can reply. The case comes back to your waiting list when someone does.",
    confirm: "Send question",
  },
};

export default function ReviewCaseItem({
  item,
}: Readonly<{ item: ReviewCase }>) {
  const { pending, error, clearError, decide } = useCaseActions();
  const [deciding, setDeciding] = useState<Decision | null>(null);
  const [reason, setReason] = useState("");

  const close = () => {
    setDeciding(null);
    setReason("");
    clearError();
  };

  return (
    <div className="p-4">
      <ItemRow
        actions={
          <>
            {item.status === "PENDING_REVIEW" && (
              <div className="flex gap-1">
                <Button
                  size="sm"
                  disabled={pending}
                  onClick={() => setDeciding("approve")}
                >
                  Approve
                </Button>
                <Button
                  variant="quiet"
                  size="sm"
                  disabled={pending}
                  onClick={() => setDeciding("reject")}
                >
                  Reject
                </Button>
                <Button
                  variant="quiet"
                  size="sm"
                  disabled={pending}
                  onClick={() => setDeciding("request-information")}
                >
                  Ask for more information
                </Button>
              </div>
            )}
          </>
        }
      >
        <p className="font-medium">{item.title}</p>
        <p className="text-body-sm text-fg-tertiary">
          {item.place} · {item.author} saw it{" "}
          <LocalTime iso={item.observed_at} />
        </p>
        <EvidencePhotos
          photos={item.photos}
          audience="admin"
          tenancyId={item.tenancy_id}
        />
        {item.description && (
          <p className="mt-2 whitespace-pre-line text-fg-secondary">
            {item.description}
          </p>
        )}
        <dl className="mt-3 space-y-1 text-body-sm">
          <div>
            <dt className="inline text-fg-tertiary">
              Landlord&apos;s reason:{" "}
            </dt>
            <dd className="inline">
              {item.landlord_rejection_reason ?? "Never answered"}
            </dd>
          </div>
          <div>
            <dt className="inline text-fg-tertiary">
              Asked for a decision by {item.escalated_by}:{" "}
            </dt>
            <dd className="inline">{item.escalation_reason}</dd>
          </div>
          {item.admin_reason && (
            <div>
              <dt className="inline text-fg-tertiary">Your reason: </dt>
              <dd className="inline">{item.admin_reason}</dd>
            </div>
          )}
        </dl>
        {item.information_thread.length > 0 && (
          <ul className="mt-3 space-y-2 border-t border-default pt-3 text-body-sm">
            {item.information_thread.map((message) => (
              <li key={`${message.at}-${message.kind}`}>
                <span className="font-medium">
                  {message.kind === "QUESTION"
                    ? `${message.by} asked`
                    : `${message.by} replied`}
                  :{" "}
                </span>
                <span className="whitespace-pre-line">{message.text}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-caption text-fg-tertiary">
          {OUTCOME[item.status]}
        </p>
      </ItemRow>

      {deciding && (
        <ConfirmDialog
          open
          title={DIALOG[deciding].title}
          message={DIALOG[deciding].message}
          confirmLabel={DIALOG[deciding].confirm}
          pending={pending}
          confirmDisabled={reason.trim() === ""}
          error={error?.message}
          onConfirm={async () => {
            if (await decide(item.id, deciding, reason.trim())) close();
          }}
          onCancel={close}
        >
          <TextArea
            label={
              deciding === "request-information" ? "Your question" : "Reason"
            }
            name="reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            required
          />
        </ConfirmDialog>
      )}
    </div>
  );
}
