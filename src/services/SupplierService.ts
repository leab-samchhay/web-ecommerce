import type { AxiosResponse } from "axios";
import apiClient from "../api/apiClient";
import type { ApiResponse } from "../api/apiResponse";
import type { PagedResponse } from "../api/pageResponse";
import type {
  SupplierModel,
  SupplierRequestModel,
} from "../model/SupplierModel";

const END_POINT = "Supplier";

export const SupplierService = {
  getSuppliers: async (
    page = 1,
    pageSize = 10
  ): Promise<AxiosResponse<ApiResponse<PagedResponse<SupplierModel>>>> => {
    return await apiClient.get(`${END_POINT}?page=${page}&pageSize=${pageSize}`);
  },

  getSuppliersAll: async (): Promise<
    AxiosResponse<ApiResponse<SupplierModel[]>>
  > => {
    return await apiClient.get(`${END_POINT}/all`);
  },

  getSupplierById: async (
    id: number
  ): Promise<AxiosResponse<ApiResponse<SupplierModel>>> => {
    return await apiClient.get(`${END_POINT}/${id}`);
  },

  postSupplier: async (
    data: SupplierRequestModel
  ): Promise<AxiosResponse<ApiResponse<SupplierModel>>> => {
    return await apiClient.post(`${END_POINT}`, data);
  },

  putSupplier: async (
    id: number,
    data: SupplierRequestModel
  ): Promise<AxiosResponse<ApiResponse<SupplierModel>>> => {
    return await apiClient.put(`${END_POINT}/${id}`, data);
  },

  deleteSupplier: async (
    id: number
  ): Promise<AxiosResponse<ApiResponse<boolean>>> => {
    return await apiClient.delete(`${END_POINT}/${id}`);
  },
};
