"use client";
import Button from "@/components/common/button";
import useRequestActions from "@/hooks/form/useRequestActions";
import { useState } from "react";

import CorrectionDialog from "./correction-dialog";
import RemovalDialog from "./removal-dialog";

type AskAdminButtonsProp = Readonly<{
  recordId: number;
  title: string;
  description: string | null;
  tenancyId?: number;
  asAdmin?: boolean;
  canCorrect: boolean;
  canRemove: boolean;
  waiting: boolean;
}>;

type Asking = "correction" | "removal" | null;

export default function AskAdminButtons({
  recordId,
  title,
  description,
  tenancyId,
  asAdmin = false,
  canCorrect,
  canRemove,
  waiting,
}: AskAdminButtonsProp) {
  const { pending, error, clearError, askCorrection, askRemoval } =
    useRequestActions(tenancyId, asAdmin);
  const [asking, setAsking] = useState<Asking>(null);

  const close = () => {
    setAsking(null);
    clearError();
  };

  if (waiting) {
    return (
      <p className="self-center text-body-sm text-fg-tertiary">
        Waiting for an admin
      </p>
    );
  }

  return (
    <>
      {canCorrect && (
        <Button
          variant="quiet"
          size="sm"
          onClick={() => setAsking("correction")}
        >
          {asAdmin
            ? "Ask for a correction as the landlord"
            : "Ask for a correction"}
        </Button>
      )}
      {canRemove && (
        <Button variant="quiet" size="sm" onClick={() => setAsking("removal")}>
          {asAdmin ? "Ask to remove as the landlord" : "Ask to remove"}
        </Button>
      )}

      {asking === "correction" && (
        <CorrectionDialog
          recordId={recordId}
          title={title}
          description={description}
          pending={pending}
          error={error}
          onCancel={close}
          onSend={async (body) => {
            if (await askCorrection(body)) close();
          }}
        />
      )}

      {asking === "removal" && (
        <RemovalDialog
          recordId={recordId}
          title={title}
          pending={pending}
          error={error}
          onCancel={close}
          onSend={async (body) => {
            if (await askRemoval(body)) close();
          }}
        />
      )}
    </>
  );
}
