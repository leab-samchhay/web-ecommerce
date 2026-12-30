import type { AxiosResponse } from "axios";
import apiClient from "../api/apiClient";
import type { ApiResponse } from "../api/apiResponse";
import type { PagedResponse } from "../api/pageResponse";
import type { StockMovementModel } from "../model/StockMovementModel";

const END_POINT = "StockMovement";

export const StockMovementService = {
  getMovements: async (
    page = 1,
    pageSize = 10,
    filters?: {
      movementType?: string;
      referenceType?: string;
      referenceId?: number;
      productId?: number;
      search?: string;
      fromDate?: string;
      toDate?: string;
    }
  ): Promise<AxiosResponse<ApiResponse<PagedResponse<StockMovementModel>>>> => {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    if (filters?.movementType) params.set("movementType", filters.movementType);
    if (filters?.referenceType) params.set("referenceType", filters.referenceType);
    if (filters?.referenceId) params.set("referenceId", String(filters.referenceId));
    if (filters?.productId) params.set("productId", String(filters.productId));
    if (filters?.search?.trim()) params.set("search", filters.search.trim());
    if (filters?.fromDate) params.set("fromDate", filters.fromDate);
    if (filters?.toDate) params.set("toDate", filters.toDate);

    return await apiClient.get(`${END_POINT}?${params.toString()}`);
  },

  getByPurchaseId: async (
    purchaseId: number
  ): Promise<AxiosResponse<ApiResponse<StockMovementModel[]>>> => {
    return await apiClient.get(`${END_POINT}/purchase/${purchaseId}`);
  },
};
