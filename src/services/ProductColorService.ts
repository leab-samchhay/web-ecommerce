import type { AxiosResponse } from "axios";
import apiClient from "../api/apiClient";
import type { ApiResponse } from "../api/apiResponse";
import type { PagedResponse } from "../api/pageResponse";
import type {
  ProductColorModel,
  ProductColorRequestModel,
} from "../model/ProductColorModel";

const END_POINT = "ProductColor";

export const ProductColorService = {
  getProductColors: async (
    page = 1,
    pageSize = 10
  ): Promise<AxiosResponse<ApiResponse<PagedResponse<ProductColorModel>>>> => {
    return await apiClient.get(`${END_POINT}?page=${page}&pageSize=${pageSize}`);
  },

  getProductColorsAll: async (): Promise<
    AxiosResponse<ApiResponse<ProductColorModel[]>>
  > => {
    return await apiClient.get(`${END_POINT}/all`);
  },

  getByProductId: async (
    productId: number
  ): Promise<AxiosResponse<ApiResponse<ProductColorModel[]>>> => {
    return await apiClient.get(`${END_POINT}/product/${productId}`);
  },

  getByColorId: async (
    colorId: number
  ): Promise<AxiosResponse<ApiResponse<ProductColorModel[]>>> => {
    return await apiClient.get(`${END_POINT}/color/${colorId}`);
  },

  getProductColorById: async (
    id: number
  ): Promise<AxiosResponse<ApiResponse<ProductColorModel>>> => {
    return await apiClient.get(`${END_POINT}/${id}`);
  },

  postProductColor: async (
    data: ProductColorRequestModel
  ): Promise<AxiosResponse<ApiResponse<ProductColorModel>>> => {
    return await apiClient.post(`${END_POINT}`, data);
  },

  putProductColor: async (
    id: number,
    data: ProductColorRequestModel
  ): Promise<AxiosResponse<ApiResponse<ProductColorModel>>> => {
    return await apiClient.put(`${END_POINT}/${id}`, data);
  },

  deleteProductColor: async (
    id: number
  ): Promise<AxiosResponse<ApiResponse<boolean>>> => {
    return await apiClient.delete(`${END_POINT}/${id}`);
  },
};
