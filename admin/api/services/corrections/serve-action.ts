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

export const handleGetMyCorrections = async (
  tenancyId: number | string | null,
  unitId?: number,
) => {
  try {
    const data = await ApiServiceServer<Correction[]>({
      url:
        tenancyId === null
          ? EndPoints.corrections.landlord
          : EndPoints.corrections.tenant(tenancyId),
      method: "GET",
      params: tenancyId === null ? { unit_id: unitId } : undefined,
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error, redirectOnUnauth);
  }
};

export const handleAskCorrection = async (
  body: CorrectionBody,
  tenancyId?: number,
  asAdmin = false,
) => {
  try {
    const data = await ApiServiceServer<Correction>({
      url: asAdmin
        ? EndPoints.corrections.admin_ask
        : tenancyId === undefined
          ? EndPoints.corrections.landlord
          : EndPoints.corrections.tenant(tenancyId),
      method: "POST",
      data: body,
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error, redirectOnUnauth);
  }
};

export const handleWithdrawCorrection = async (
  id: number,
  tenancyId?: number,
  asAdmin = false,
) => {
  try {
    const data = await ApiServiceServer<Correction>({
      url: asAdmin
        ? EndPoints.corrections.admin_withdraw(id)
        : tenancyId === undefined
          ? EndPoints.corrections.landlord_withdraw(id)
          : EndPoints.corrections.tenant_withdraw(tenancyId, id),
      method: "POST",
      data: {},
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error, redirectOnUnauth);
  }
};
