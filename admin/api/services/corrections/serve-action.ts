"use server";
import { EndPoints } from "@/api/api-config";
import { ApiServiceServer } from "@/api/api-helper";
import type {
  Correction,
  CorrectionBody,
  CorrectionPage,
} from "@/types/corrections/models";
import { handleSSRActionError } from "@/utils/server-side-error-handler";

const redirectOnUnauth = { redirectOnUnauth: true };

export const handleGetCorrections = async (params: {
  status?: string;
  page?: number;
}) => {
  try {
    const data = await ApiServiceServer<CorrectionPage>({
      url: EndPoints.corrections.list,
      method: "GET",
      params,
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error, redirectOnUnauth);
  }
};

export const handleGetCorrection = async (id: number | string) => {
  try {
    const data = await ApiServiceServer<Correction>({
      url: EndPoints.corrections.detail(id),
      method: "GET",
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error, redirectOnUnauth);
  }
};

export const handleDecideCorrection = async (
  id: number,
  action: "approve" | "reject",
  idempotencyKey: string,
  reason: string,
) => {
  try {
    const data = await ApiServiceServer<Correction>({
      url: EndPoints.corrections.decide(id, action),
      method: "POST",
      data: { idempotency_key: idempotencyKey, reason },
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error, redirectOnUnauth);
  }
};

export const handleGetTenantCorrections = async (
  tenancyId: number | string,
) => {
  try {
    const data = await ApiServiceServer<Correction[]>({
      url: EndPoints.corrections.tenant(tenancyId),
      method: "GET",
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error, redirectOnUnauth);
  }
};

export const handleRequestTenantCorrection = async (
  tenancyId: number,
  body: CorrectionBody,
) => {
  try {
    const data = await ApiServiceServer<Correction>({
      url: EndPoints.corrections.tenant(tenancyId),
      method: "POST",
      data: body,
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error);
  }
};

export const handleCancelTenantCorrection = async (
  tenancyId: number,
  id: number,
) => {
  try {
    const data = await ApiServiceServer<Correction>({
      url: EndPoints.corrections.tenantCancel(tenancyId, id),
      method: "POST",
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error);
  }
};
