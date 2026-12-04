"use client";
import { UserAtom } from "@/api/services/auth/jotai";
import Button from "@/components/common/button";
import EmptyNote from "@/components/common/empty-note";
import ConfirmDialog from "@/components/common/modal/confirm-dialog";
import Section from "@/components/common/section";
import SurfaceList from "@/components/common/surface-list";
import { LandlordTypes, TenantUploadTypes } from "@/constants/documents";
import useDocumentActions from "@/hooks/form/useDocumentActions";
import type { DocumentAudience, PaperDocument } from "@/types/documents/models";
import { useAtomValue } from "jotai";
import { Plus } from "lucide-react";
import { useState } from "react";

import DocumentItem from "./document-item";
import UploadDialog from "./upload-dialog";

type DocumentsSectionProp = Readonly<{
  audience: DocumentAudience;
  documents: PaperDocument[];
  tenancyId: number;
  unitId: number;
  canUpload: boolean;
  heading?: string;
  issueId?: number;
}>;

type Dialog =
  | { kind: "upload" }
  | { kind: "version"; document: PaperDocument }
  | { kind: "flag"; versionId: number }
  | { kind: "escalate"; document: PaperDocument; versionId: number }
  | {
      kind: "answer";
      document: PaperDocument;
      versionId: number;
      question: string;
    };

export default function DocumentsSection({
  audience,
  documents,
  tenancyId,
  unitId,
  canUpload,
  heading = "Papers",
  issueId,
}: DocumentsSectionProp) {
  const actions = useDocumentActions({
    audience,
    tenancyId,
    unitId,
    issueId,
  });
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const me = useAtomValue(UserAtom);
  const actsForTenant = audience === "admin" && me?.is_top_level_admin === true;

  if (documents.length === 0 && !canUpload) return null;

  const close = () => {
    setDialog(null);
    actions.clearError();
  };
  const finish = async (done: Promise<boolean>) => {
    if (await done) close();
  };

  return (
    <Section
      title={heading}
      action={
        canUpload && audience !== "admin" ? (
          <Button
            size="sm"
            className="gap-2"
            onClick={() => setDialog({ kind: "upload" })}
          >
            <Plus aria-hidden className="size-4" />
            {issueId
              ? "Add a receipt"
              : audience === "tenant"
                ? "Upload a paper"
                : "Publish a paper"}
          </Button>
        ) : undefined
      }
    >
      {documents.length === 0 ? (
        <EmptyNote>
          {issueId
            ? "Receipts for this repair appear here."
            : audience === "tenant"
              ? "Papers about this tenancy appear here. You can upload a notice or a receipt."
              : "Publish the tenancy agreement, notices and receipts here. Tenants see them on their tenancy."}
        </EmptyNote>
      ) : (
        <SurfaceList>
          {documents.map((document) => {
            const latest = document.versions.at(-1);
            const waiting = latest?.confirmation === "WAITING";
            const stuck =
              latest?.confirmation === "FLAGGED" ||
              latest?.confirmation === "EXPIRED";
            return (
              <DocumentItem
                key={document.id}
                document={document}
                audience={audience}
                tenancyId={tenancyId}
                actions={
                  latest && (
                    <>
                      {(audience === "tenant" || actsForTenant) && waiting && (
                        <>
                          <Button
                            size="sm"
                            pending={actions.pending}
                            onClick={() => actions.confirm(latest.id)}
                          >
                            {actsForTenant
                              ? "Confirm for the tenant"
                              : "Confirm"}
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() =>
                              setDialog({ kind: "flag", versionId: latest.id })
                            }
                          >
                            {actsForTenant
                              ? "Flag for the tenant"
                              : "Flag a problem"}
                          </Button>
                        </>
                      )}
                      {audience !== "admin" &&
                        latest.confirmation === "INFORMATION_REQUESTED" && (
                          <Button
                            size="sm"
                            onClick={() =>
                              setDialog({
                                kind: "answer",
                                document,
                                versionId: latest.id,
                                question:
                                  latest.information_thread.findLast(
                                    (message) => message.kind === "QUESTION",
                                  )?.text ??
                                  "An admin asked for more information.",
                              })
                            }
                          >
                            Reply to the admin
                          </Button>
                        )}
                      {(audience !== "admin" || actsForTenant) && stuck && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            setDialog({
                              kind: "escalate",
                              document,
                              versionId: latest.id,
                            })
                          }
                        >
                          {actsForTenant
                            ? "Ask an admin to decide for the tenant"
                            : "Ask an admin to decide"}
                        </Button>
                      )}
                      {((audience === "landlord" && canUpload) ||
                        (audience === "tenant" &&
                          canUpload &&
                          document.created_by_id === me?.id)) && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            setDialog({ kind: "version", document })
                          }
                        >
                          New version
                        </Button>
                      )}
                    </>
                  )
                }
              />
            );
          })}
        </SurfaceList>
      )}

      {dialog?.kind === "upload" && (
        <UploadDialog
          heading={
            issueId
              ? "Add a receipt"
              : audience === "tenant"
                ? "Upload a paper"
                : "Publish a paper"
          }
          confirmLabel={audience === "tenant" ? "Upload" : "Publish"}
          types={
            issueId
              ? null
              : audience === "tenant"
                ? TenantUploadTypes
                : LandlordTypes
          }
          pending={actions.pending}
          error={actions.error}
          onSubmit={(fields, file) => finish(actions.upload(fields, file))}
          onCancel={close}
        />
      )}
      {dialog?.kind === "version" && (
        <UploadDialog
          heading={
            audience === "tenant"
              ? "Upload a new version"
              : "Publish a new version"
          }
          confirmLabel={
            audience === "tenant" ? "Upload version" : "Publish version"
          }
          types={null}
          initialTitle={dialog.document.versions.at(-1)?.title}
          pending={actions.pending}
          error={actions.error}
          onSubmit={(fields, file) =>
            finish(actions.addVersion(dialog.document.id, fields, file))
          }
          onCancel={close}
        />
      )}
      {dialog?.kind === "flag" && (
        <ConfirmDialog
          open
          title="Flag a problem?"
          message="Your landlord is told and can publish a corrected version. Say what is wrong."
          confirmLabel="Flag it"
          reasonLabel="What is wrong with it?"
          pending={actions.pending}
          error={actions.error?.message}
          onConfirm={(reason) => finish(actions.flag(dialog.versionId, reason))}
          onCancel={close}
        />
      )}
      {dialog?.kind === "answer" && (
        <ConfirmDialog
          open
          title="Reply to the admin"
          message={dialog.question}
          confirmLabel="Send reply"
          reasonLabel="Your reply"
          pending={actions.pending}
          error={actions.error?.message}
          onConfirm={(message) =>
            finish(
              actions.answerAdmin(
                dialog.document.id,
                dialog.versionId,
                message,
              ),
            )
          }
          onCancel={close}
        />
      )}
      {dialog?.kind === "escalate" && (
        <ConfirmDialog
          open
          title="Ask an admin to decide?"
          message="An admin reads both sides and makes the final call. Tell them why you need one."
          confirmLabel="Ask an admin to decide"
          reasonLabel="Reason"
          pending={actions.pending}
          error={actions.error?.message}
          onConfirm={(reason) =>
            finish(
              actions.escalate(dialog.document.id, dialog.versionId, reason),
            )
          }
          onCancel={close}
        />
      )}
    </Section>
  );
}
