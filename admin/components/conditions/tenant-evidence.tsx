"use client";
import Button from "@/components/common/button";
import EmptyNote from "@/components/common/empty-note";
import ItemRow from "@/components/common/item-row";
import LocalTime from "@/components/common/local-time";
import Section from "@/components/common/section";
import SurfaceList from "@/components/common/surface-list";
import { canEscalate, evidenceLabel } from "@/constants/evidence";
import useEvidenceActions from "@/hooks/form/useEvidenceActions";
import type { ConditionEvidence } from "@/types/evidence/models";
import type { Removal } from "@/types/removals/models";
import { Plus } from "lucide-react";
import { useState } from "react";

import EscalateDialog from "./escalate-dialog";
import EvidenceDialog from "./evidence-dialog";
import EvidencePhotos from "./evidence-photos";
import InformationThread from "./information-thread";
import RecordRequest from "./record-request";
import ReplyDialog from "./reply-dialog";
import { latestByRecord } from "./tenant-conditions";

type TenantEvidenceProp = Readonly<{
  tenancyId: number;
  reports: ConditionEvidence[];
  canReport: boolean;
  removals: Removal[];
}>;

export default function TenantEvidence({
  tenancyId,
  reports,
  canReport,
  removals,
}: TenantEvidenceProp) {
  const removalFor = latestByRecord(removals, (r) =>
    r.items.map((item) => item.record_id),
  );
  const { pending, error, clearError, submit, withdraw, escalate, respond } =
    useEvidenceActions();
  const [reporting, setReporting] = useState(false);
  const [escalating, setEscalating] = useState<ConditionEvidence | null>(null);
  const [replying, setReplying] = useState<ConditionEvidence | null>(null);

  if (reports.length === 0 && !canReport) return null;

  const closeDialog = () => {
    setReporting(false);
    setEscalating(null);
    setReplying(null);
    clearError();
  };

  return (
    <Section
      title="Conditions you reported"
      action={
        canReport ? (
          <Button
            size="sm"
            className="gap-2"
            onClick={() => setReporting(true)}
          >
            <Plus aria-hidden className="size-4" />
            Report a condition
          </Button>
        ) : undefined
      }
    >
      {reports.length === 0 ? (
        <EmptyNote>
          See something the landlord hasn&apos;t noted, like damage or damp?
          Report it here and your landlord can approve it.
        </EmptyNote>
      ) : (
        <SurfaceList>
          {reports.map((report) => (
            <li key={report.id} className="p-4">
              <ItemRow
                actions={
                  <>
                    {report.status === "NEEDS_INFORMATION" && (
                      <Button
                        size="sm"
                        disabled={pending}
                        onClick={() => setReplying(report)}
                      >
                        Reply
                      </Button>
                    )}
                    {(report.status === "PENDING_REVIEW" ||
                      report.status === "NEEDS_INFORMATION") && (
                      <Button
                        variant="quiet"
                        size="sm"
                        disabled={pending}
                        onClick={() => void withdraw(tenancyId, report.id)}
                      >
                        Withdraw
                      </Button>
                    )}
                    {canEscalate(report) && (
                      <Button
                        variant="quiet"
                        size="sm"
                        disabled={pending}
                        onClick={() => setEscalating(report)}
                      >
                        Ask an admin to decide
                      </Button>
                    )}
                  </>
                }
              >
                <p className="font-medium">{report.title}</p>
                {report.description && (
                  <p className="mt-1 whitespace-pre-line text-fg-secondary">
                    {report.description}
                  </p>
                )}
                <p className="mt-1.5 text-body-sm text-fg-tertiary">
                  Seen <LocalTime iso={report.observed_at} /> ·{" "}
                  {evidenceLabel(report, "tenant")}
                </p>
                <EvidencePhotos
                  photos={report.photos}
                  audience="tenant"
                  tenancyId={tenancyId}
                />
                <InformationThread messages={report.information_thread} />
                {report.status === "APPROVED" && (
                  <RecordRequest
                    kind="removal"
                    tenancyId={tenancyId}
                    recordId={report.record_id}
                    recordTitle={report.title}
                    latest={removalFor.get(report.record_id)}
                    canAsk={canReport}
                  />
                )}
                {report.rejection_reason && (
                  <p className="mt-1 text-body-sm text-fg-secondary">
                    Reason: {report.rejection_reason}
                  </p>
                )}
                {report.admin_reason && (
                  <p className="mt-1 text-body-sm text-fg-secondary">
                    Admin&apos;s reason: {report.admin_reason}
                  </p>
                )}
              </ItemRow>
            </li>
          ))}
        </SurfaceList>
      )}

      {escalating && (
        <EscalateDialog
          title={escalating.title}
          pending={pending}
          error={error}
          onCancel={closeDialog}
          onConfirm={async (reason) => {
            if (await escalate(escalating.id, reason, tenancyId)) closeDialog();
          }}
        />
      )}

      {error && !reporting && !escalating && !replying && (
        <p role="alert" className="mt-3 text-body-sm text-error">
          Your report was sent, but a photo could not be added: {error.message}
        </p>
      )}

      {replying && (
        <ReplyDialog
          report={replying}
          pending={pending}
          error={error}
          onCancel={closeDialog}
          onSend={async (body, photos) => {
            if (await respond(tenancyId, replying.id, body, photos)) {
              closeDialog();
            }
          }}
        />
      )}

      {reporting && (
        <EvidenceDialog
          pending={pending}
          error={error}
          onCancel={closeDialog}
          onSend={async (body, photos) => {
            if (await submit(tenancyId, body, photos)) setReporting(false);
          }}
        />
      )}
    </Section>
  );
}
