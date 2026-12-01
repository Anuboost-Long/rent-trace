"use server";
import { EndPoints } from "@/api/api-config";
import { ApiServiceServer } from "@/api/api-helper";
import type { AuditFilters, AuditPage } from "@/types/audit/models";
import { handleSSRActionError } from "@/utils/server-side-error-handler";

export const handleGetAuditLog = async (params: AuditFilters = {}) => {
  try {
    const data = await ApiServiceServer<AuditPage>({
      url: EndPoints.audit.list,
      method: "GET",
      params,
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error, { redirectOnUnauth: true });
  }
};
