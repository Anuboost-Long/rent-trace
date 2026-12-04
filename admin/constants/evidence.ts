import type {
  ConditionEvidence,
  EvidenceAudience,
} from "@/types/evidence/models";

export const canEscalate = (report: ConditionEvidence) =>
  report.status === "EXPIRED" ||
  (report.status === "DISPUTED" && report.escalated_at === null);

export const canAskToRemove = (report: ConditionEvidence) =>
  report.status === "APPROVED" ||
  report.status === "REJECTED" ||
  report.status === "CANCELLED";

export const evidenceLabel = (
  report: ConditionEvidence,
  audience: EvidenceAudience | "admin",
) => {
  const tenant = audience === "tenant";
  const admin = audience === "admin";
  switch (report.status) {
    case "PENDING_REVIEW":
      if (admin) return "Waiting for the landlord";
      return tenant ? "Waiting for your landlord" : "Waiting for you";
    case "NEEDS_INFORMATION":
      if (report.escalated_at) return "An admin asked for more information";
      return tenant
        ? "Your landlord asked for more"
        : "Waiting for the tenant's reply";
    case "APPROVED":
      return report.admin_reason ? "Approved by an admin" : "Approved";
    case "REJECTED":
      return "Rejected by an admin";
    case "DISPUTED":
      return report.escalated_at ? "With an admin" : "Rejected";
    case "CANCELLED":
      return tenant ? "Withdrawn" : "Withdrawn by the tenant";
    case "EXPIRED":
      return tenant ? "Expired — send a new report" : "Expired";
  }
};
