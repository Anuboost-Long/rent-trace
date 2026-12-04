"use server";
import { EndPoints } from "@/api/api-config";
import { ApiServiceServer } from "@/api/api-helper";
import type {
  Removal,
  RemovalBody,
  RemovalPage,
} from "@/types/removals/models";
import { handleSSRActionError } from "@/utils/server-side-error-handler";

const redirectOnUnauth = { redirectOnUnauth: true };

export const handleGetRemovals = async (params: {
  status?: string;
  page?: number;
}) => {
  try {
    const data = await ApiServiceServer<RemovalPage>({
      url: EndPoints.removals.list,
      method: "GET",
      params,
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error, redirectOnUnauth);
  }
};

export const handleGetRemoval = async (id: number | string) => {
  try {
    const data = await ApiServiceServer<Removal>({
      url: EndPoints.removals.detail(id),
      method: "GET",
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error, redirectOnUnauth);
  }
};

export const handleDecideRemoval = async (
  id: number,
  action: "approve" | "reject",
  idempotencyKey: string,
  reason: string,
) => {
  try {
    const data = await ApiServiceServer<Removal>({
      url: EndPoints.removals.decide(id, action),
      method: "POST",
      data: { idempotency_key: idempotencyKey, reason },
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error, redirectOnUnauth);
  }
};

export const handleGetMyRemovals = async (
  tenancyId: number | string | null,
  unitId?: number,
) => {
  try {
    const data = await ApiServiceServer<Removal[]>({
      url:
        tenancyId === null
          ? EndPoints.removals.landlord
          : EndPoints.removals.tenant(tenancyId),
      method: "GET",
      params: tenancyId === null ? { unit_id: unitId } : undefined,
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error, redirectOnUnauth);
  }
};

export const handleAskRemoval = async (
  body: RemovalBody,
  tenancyId?: number,
  asAdmin = false,
) => {
  try {
    const data = await ApiServiceServer<Removal>({
      url: asAdmin
        ? EndPoints.removals.admin_ask
        : tenancyId === undefined
          ? EndPoints.removals.landlord
          : EndPoints.removals.tenant(tenancyId),
      method: "POST",
      data: body,
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error, redirectOnUnauth);
  }
};

export const handleWithdrawRemoval = async (
  id: number,
  tenancyId?: number,
  asAdmin = false,
) => {
  try {
    const data = await ApiServiceServer<Removal>({
      url: asAdmin
        ? EndPoints.removals.admin_withdraw(id)
        : tenancyId === undefined
          ? EndPoints.removals.landlord_withdraw(id)
          : EndPoints.removals.tenant_withdraw(tenancyId, id),
      method: "POST",
      data: {},
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error, redirectOnUnauth);
  }
};
