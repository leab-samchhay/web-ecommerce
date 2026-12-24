import type { AxiosResponse } from "axios";
import apiClient from "../api/apiClient";
import type { ApiResponse } from "../api/apiResponse";
import type { PagedResponse } from "../api/pageResponse";
import type { ColorModel, ColorRequestModel } from "../model/ColorModel";

const END_POINT = "Color";

export const ColorService = {
  getColors: async (
    page = 1,
    pageSize = 10
  ): Promise<AxiosResponse<ApiResponse<PagedResponse<ColorModel>>>> => {
    return await apiClient.get(`${END_POINT}?page=${page}&pageSize=${pageSize}`);
  },

  getColorsAll: async (): Promise<AxiosResponse<ApiResponse<ColorModel[]>>> => {
    return await apiClient.get(`${END_POINT}/all`);
  },

  getColorById: async (
    id: number
  ): Promise<AxiosResponse<ApiResponse<ColorModel>>> => {
    return await apiClient.get(`${END_POINT}/${id}`);
  },

  postColor: async (
    data: ColorRequestModel
  ): Promise<AxiosResponse<ApiResponse<ColorModel>>> => {
    return await apiClient.post(`${END_POINT}`, data);
  },

  putColor: async (
    id: number,
    data: ColorRequestModel
  ): Promise<AxiosResponse<ApiResponse<ColorModel>>> => {
    return await apiClient.put(`${END_POINT}/${id}`, data);
  },

  deleteColor: async (
    id: number
  ): Promise<AxiosResponse<ApiResponse<boolean>>> => {
    return await apiClient.delete(`${END_POINT}/${id}`);
  },
};
