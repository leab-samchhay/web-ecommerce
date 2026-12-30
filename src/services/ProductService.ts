import apiClient from "../api/apiClient";
import type { ApiResponse } from "../api/apiResponse";
import type { PagedResponse } from "../api/pageResponse";
import type { ProductModel, ProductPayload } from "../model/ProductModel";

const END_POINT = "product";

export const ProductService = {
  getProducts: async (
    page = 1,
    pageSize = 10,
    colorId?: number
  ): Promise<ApiResponse<PagedResponse<ProductModel>>> => {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    if (colorId) params.set("colorId", String(colorId));

    const res = await apiClient.get<ApiResponse<PagedResponse<ProductModel>>>(
      `${END_POINT}?${params.toString()}`
    );
    return res.data;
  },

  getAllProducts: async (colorId?: number): Promise<ApiResponse<ProductModel[]>> => {
    const query = colorId ? `?colorId=${colorId}` : "";
    const res = await apiClient.get<ApiResponse<ProductModel[]>>(`${END_POINT}/all${query}`);
    return res.data;
  },

  getProductById: async (id: number): Promise<ApiResponse<ProductModel>> => {
    const res = await apiClient.get<ApiResponse<ProductModel>>(`${END_POINT}/${id}`);
    return res.data;
  },

  createProduct: async (payload: ProductPayload): Promise<ApiResponse<ProductModel>> => {
    const res = await apiClient.post<ApiResponse<ProductModel>>(END_POINT, payload);
    return res.data;
  },

  updateProduct: async (
    id: number,
    payload: ProductPayload
  ): Promise<ApiResponse<ProductModel>> => {
    const res = await apiClient.put<ApiResponse<ProductModel>>(
      `${END_POINT}/${id}`,
      payload
    );
    return res.data;
  },

  deleteProduct: async (id: number): Promise<ApiResponse<boolean>> => {
    const res = await apiClient.delete<ApiResponse<boolean>>(`${END_POINT}/${id}`);
    return res.data;
  },
};
