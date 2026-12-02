"use client";
import { UserAtom } from "@/api/services/auth/jotai";
import Button from "@/components/common/button";
import TextArea from "@/components/common/inputs/text-area-input";
import ItemRow from "@/components/common/item-row";
import LocalTime from "@/components/common/local-time";
import ConfirmDialog from "@/components/common/modal/confirm-dialog";
import Section from "@/components/common/section";
import SurfaceList from "@/components/common/surface-list";
import AskAdminButtons from "@/components/requests/ask-admin-buttons";
import {
  canAskToRemove,
  canEscalate,
  evidenceLabel,
} from "@/constants/evidence";
import useEvidenceActions from "@/hooks/form/useEvidenceActions";
import type { ConditionEvidence } from "@/types/evidence/models";
import { useAtomValue } from "jotai";
import { useState } from "react";

import AnswerAdminDialog from "./answer-admin-dialog";
import AskInformationDialog from "./ask-information-dialog";
import EscalateDialog from "./escalate-dialog";
import EvidencePhotos from "./evidence-photos";
import InformationThread from "./information-thread";
import ReplyDialog from "./reply-dialog";

type LandlordEvidenceProp = Readonly<{
  reports: ConditionEvidence[];
  audience?: "landlord" | "admin";
  waitingIds?: number[];
}>;

export default function LandlordEvidence({
  reports,
  audience = "landlord",
  waitingIds = [],
}: LandlordEvidenceProp) {
  const asAdmin = audience === "admin";
  const me = useAtomValue(UserAtom);
  const canAct = !asAdmin || me?.is_top_level_admin === true;
  const {
    pending,
    error,
    clearError,
    approve,
    reject,
    escalate,
    askForInformation,
    answerAdmin,
    respond,
    withdraw,
  } = useEvidenceActions(asAdmin);
  const [escalating, setEscalating] = useState<ConditionEvidence | null>(null);
  const [rejecting, setRejecting] = useState<ConditionEvidence | null>(null);
  const [asking, setAsking] = useState<ConditionEvidence | null>(null);
  const [replying, setReplying] = useState<ConditionEvidence | null>(null);
  const [answering, setAnswering] = useState<ConditionEvidence | null>(null);
  const [reason, setReason] = useState("");

  if (reports.length === 0) return null;

  const closeReject = () => {
    setRejecting(null);
    setReason("");
    clearError();
  };

  return (
    <Section
      title="Conditions reported by tenants"
      hint={
        asAdmin && canAct
          ? "You are acting as a super admin. What you do is recorded under your name, for the person you act for."
          : undefined
      }
    >
      <SurfaceList>
        {reports.map((report) => (
          <li key={report.id} className="p-4">
            <ItemRow
              actions={
                <>
                  {canAct && canAskToRemove(report) && (
                    <AskAdminButtons
                      recordId={report.record_id}
                      title={report.title}
                      description={report.description}
                      asAdmin={asAdmin}
                      canCorrect={report.status === "APPROVED"}
                      canRemove
                      waiting={waitingIds.includes(report.record_id)}
                    />
                  )}
                  {!asAdmin && canEscalate(report) && (
                    <Button
                      variant="quiet"
                      size="sm"
                      disabled={pending}
                      onClick={() => setEscalating(report)}
                    >
                      Ask an admin to decide
                    </Button>
                  )}
                  {canAct && report.status === "PENDING_REVIEW" && (
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        disabled={pending}
                        onClick={() => void approve(report.id)}
                      >
                        Approve
                      </Button>
                      <Button
                        variant="quiet"
                        size="sm"
                        disabled={pending}
                        onClick={() => setAsking(report)}
                      >
                        Ask for more information
                      </Button>
                      <Button
                        variant="quiet"
                        size="sm"
                        disabled={pending}
                        onClick={() => setRejecting(report)}
                      >
                        Reject
                      </Button>
                    </div>
                  )}
                  {!asAdmin &&
                    report.status === "NEEDS_INFORMATION" &&
                    report.escalated_at !== null && (
                      <Button
                        size="sm"
                        disabled={pending}
                        onClick={() => setAnswering(report)}
                      >
                        Reply to the admin
                      </Button>
                    )}
                  {asAdmin &&
                    canAct &&
                    report.status === "NEEDS_INFORMATION" && (
                      <Button
                        size="sm"
                        disabled={pending}
                        onClick={() => setReplying(report)}
                      >
                        Reply for the tenant
                      </Button>
                    )}
                  {asAdmin &&
                    canAct &&
                    (report.status === "PENDING_REVIEW" ||
                      report.status === "NEEDS_INFORMATION") && (
                      <Button
                        variant="quiet"
                        size="sm"
                        disabled={pending}
                        onClick={() =>
                          void withdraw(report.tenancy_id, report.id)
                        }
                      >
                        Withdraw for the tenant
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
                {report.author} saw it <LocalTime iso={report.observed_at} /> ·{" "}
                {evidenceLabel(report, audience)}
              </p>
              <EvidencePhotos
                photos={report.photos}
                audience={audience}
                tenancyId={report.tenancy_id}
              />
              <InformationThread messages={report.information_thread} />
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
      {error && !rejecting && !escalating && !asking && !replying && (
        <p role="alert" className="mt-2 text-body-sm text-error">
          {error.message}
        </p>
      )}

      {escalating && (
        <EscalateDialog
          title={escalating.title}
          pending={pending}
          error={error}
          onCancel={() => {
            setEscalating(null);
            clearError();
          }}
          onConfirm={async (reason) => {
            if (await escalate(escalating.id, reason)) {
              setEscalating(null);
            }
          }}
        />
      )}

      {asking && (
        <AskInformationDialog
          title={asking.title}
          pending={pending}
          error={error}
          onCancel={() => {
            setAsking(null);
            clearError();
          }}
          onConfirm={async (question) => {
            if (await askForInformation(asking.id, question)) setAsking(null);
          }}
        />
      )}

      {answering && (
        <AnswerAdminDialog
          report={answering}
          pending={pending}
          error={error}
          onCancel={() => {
            setAnswering(null);
            clearError();
          }}
          onSend={async (message) => {
            if (await answerAdmin(answering.id, message)) setAnswering(null);
          }}
        />
      )}

      {replying && (
        <ReplyDialog
          report={replying}
          canAddPhotos={!asAdmin}
          pending={pending}
          error={error}
          onCancel={() => {
            setReplying(null);
            clearError();
          }}
          onSend={async (body, photos) => {
            if (await respond(replying.tenancy_id, replying.id, body, photos)) {
              setReplying(null);
            }
          }}
        />
      )}

      {rejecting && (
        <ConfirmDialog
          open
          title={`Reject ${rejecting.title}?`}
          message="The tenant sees your reason."
          confirmLabel="Reject report"
          pending={pending}
          confirmDisabled={reason.trim() === ""}
          error={error?.message}
          onConfirm={async () => {
            if (await reject(rejecting.id, reason.trim())) closeReject();
          }}
          onCancel={closeReject}
        >
          <TextArea
            label="Reason"
            name="reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            required
          />
        </ConfirmDialog>
      )}
    </Section>
  );
}
