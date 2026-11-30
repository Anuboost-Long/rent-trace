"use server";
import { EndPoints } from "@/api/api-config";
import { ApiServiceServer } from "@/api/api-helper";
import type { Page } from "@/types/access/models";
import type { ChangeEntry } from "@/types/history/models";
import { handleSSRActionError } from "@/utils/server-side-error-handler";

const redirectOnUnauth = { redirectOnUnauth: true };

export const handleGetChangeHistory = async (params: {
  entity?: string;
  entity_id?: number;
  page?: number;
}) => {
  try {
    const data = await ApiServiceServer<Page<ChangeEntry>>({
      url: EndPoints.history.list,
      method: "GET",
      params,
    });
    return { data, error: null };
  } catch (error) {
    return handleSSRActionError(error, redirectOnUnauth);
  }
};
