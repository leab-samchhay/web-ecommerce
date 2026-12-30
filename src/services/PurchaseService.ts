import type { AxiosResponse } from "axios";
import apiClient from "../api/apiClient";
import type { ApiResponse } from "../api/apiResponse";
import type { PagedResponse } from "../api/pageResponse";
import type {
  PurchaseModel,
  PurchaseRequestModel,
  ReceivePurchaseRequestModel,
} from "../model/PurchaseModel";
import type { StockMovementModel } from "../model/StockMovementModel";

const END_POINT = "Purchase";

export const PurchaseService = {
  getPurchases: async (
    page = 1,
    pageSize = 10,
    filters?: {
      status?: string;
      supplierId?: number;
      search?: string;
      fromDate?: string;
      toDate?: string;
    }
  ): Promise<AxiosResponse<ApiResponse<PagedResponse<PurchaseModel>>>> => {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    if (filters?.status) params.set("status", filters.status);
    if (filters?.supplierId) params.set("supplierId", String(filters.supplierId));
    if (filters?.search?.trim()) params.set("search", filters.search.trim());
    if (filters?.fromDate) params.set("fromDate", filters.fromDate);
    if (filters?.toDate) params.set("toDate", filters.toDate);
    return await apiClient.get(`${END_POINT}?${params.toString()}`);
  },

  getAllPurchases: async (): Promise<
    AxiosResponse<ApiResponse<PurchaseModel[]>>
  > => {
    return await apiClient.get(`${END_POINT}/all`);
  },

  getPurchaseById: async (
    id: number
  ): Promise<AxiosResponse<ApiResponse<PurchaseModel>>> => {
    return await apiClient.get(`${END_POINT}/${id}`);
  },

  getPurchaseMovements: async (
    id: number
  ): Promise<AxiosResponse<ApiResponse<StockMovementModel[]>>> => {
    return await apiClient.get(`${END_POINT}/${id}/movements`);
  },

  createPurchase: async (
    data: PurchaseRequestModel
  ): Promise<AxiosResponse<ApiResponse<PurchaseModel>>> => {
    return await apiClient.post(`${END_POINT}`, data);
  },

  receivePurchase: async (
    id: number,
    data: ReceivePurchaseRequestModel
  ): Promise<AxiosResponse<ApiResponse<PurchaseModel>>> => {
    return await apiClient.post(`${END_POINT}/${id}/receive`, data);
  },

  cancelPurchase: async (
    id: number
  ): Promise<AxiosResponse<ApiResponse<PurchaseModel>>> => {
    return await apiClient.post(`${END_POINT}/${id}/cancel`);
  },
};
