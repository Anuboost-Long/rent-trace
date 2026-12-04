"use client";
import Button from "@/components/common/button";
import ItemRow from "@/components/common/item-row";
import LocalTime from "@/components/common/local-time";
import Section from "@/components/common/section";
import StatusBadge from "@/components/common/status-badge";
import SurfaceList from "@/components/common/surface-list";
import { CorrectionStatusLabel } from "@/constants/corrections";
import { RemovalStatusLabel } from "@/constants/removals";
import { RemovalStatusTone, toneFor } from "@/constants/status-tones";
import useRequestActions from "@/hooks/form/useRequestActions";
import type { Correction } from "@/types/corrections/models";
import type { Removal } from "@/types/removals/models";

type RequestsSectionProp = Readonly<{
  corrections: Correction[];
  removals: Removal[];
  mySide: "TENANT" | "LANDLORD";
  tenancyId?: number;
}>;

type Row = {
  key: string;
  heading: string;
  detail: string;
  status: Correction["status"] | Removal["status"];
  label: string;
  askedBy: string;
  requesterSide: "TENANT" | "LANDLORD";
  submittedAt: string;
  adminReason: string | null;
  withdraw: () => Promise<boolean>;
};

export default function RequestsSection({
  corrections,
  removals,
  mySide,
  tenancyId,
}: RequestsSectionProp) {
  const { pending, error, withdrawCorrection, withdrawRemoval } =
    useRequestActions(tenancyId);

  const rows: Row[] = [
    ...corrections.map((correction) => ({
      key: `correction-${correction.id}`,
      heading: `Correction to ${correction.current_title}`,
      detail: correction.proposed_description,
      status: correction.status,
      label: CorrectionStatusLabel[correction.status],
      askedBy: correction.requested_by_name,
      requesterSide: correction.requester_side,
      submittedAt: correction.submitted_at,
      adminReason: correction.admin_reason,
      withdraw: () => withdrawCorrection(correction.id),
    })),
    ...removals.map((removal) => ({
      key: `removal-${removal.id}`,
      heading: `Removal of ${removal.items.map((item) => item.title ?? "a note").join(", ")}`,
      detail: removal.reason,
      status: removal.status,
      label:
        removal.status === "PENDING_REVIEW"
          ? CorrectionStatusLabel.PENDING_REVIEW
          : RemovalStatusLabel[removal.status],
      askedBy: removal.requested_by_name,
      requesterSide: removal.requester_side,
      submittedAt: removal.submitted_at,
      adminReason: removal.admin_reason,
      withdraw: () => withdrawRemoval(removal.id),
    })),
  ].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

  if (rows.length === 0) return null;

  return (
    <Section
      title="Requests to an admin"
      hint="Corrections and removals wait here until an admin decides."
    >
      <SurfaceList>
        {rows.map((row) => (
          <li key={row.key} className="p-4">
            <ItemRow
              actions={
                row.status === "PENDING_REVIEW" &&
                row.requesterSide === mySide && (
                  <Button
                    variant="quiet"
                    size="sm"
                    disabled={pending}
                    onClick={() => void row.withdraw()}
                  >
                    Withdraw
                  </Button>
                )
              }
            >
              <p className="font-medium">{row.heading}</p>
              <p className="mt-1 whitespace-pre-line text-fg-secondary">
                {row.detail}
              </p>
              <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-body-sm text-fg-tertiary">
                <StatusBadge tone={toneFor(RemovalStatusTone, row.status)}>
                  {row.label}
                </StatusBadge>
                <span>
                  {row.requesterSide === mySide
                    ? "You asked"
                    : `${row.askedBy} asked`}{" "}
                  <LocalTime iso={row.submittedAt} />
                </span>
              </p>
              {row.adminReason && (
                <p className="mt-1 text-body-sm text-fg-secondary">
                  Admin&apos;s reason: {row.adminReason}
                </p>
              )}
            </ItemRow>
          </li>
        ))}
      </SurfaceList>
      {error && (
        <p role="alert" className="mt-2 text-body-sm text-error">
          {error.message}
        </p>
      )}
    </Section>
  );
}
