import type { AxiosResponse } from "axios";
import apiClient from "../api/apiClient";
import type { ApiResponse } from "../api/apiResponse";
import type { PagedResponse } from "../api/pageResponse";
import type { CategoryModel } from "../model/CategoryModel";

const END_POINT = "category";

export const CategoryService = {
    getCategory: async (
        page: number,
        pageSize: number
    ): Promise<AxiosResponse<ApiResponse<PagedResponse<CategoryModel>>>> => {
        return await apiClient.get(`${END_POINT}?page=${page}&pageSize=${pageSize}`);
    },

    getCategoryAll : async () : Promise<AxiosResponse<ApiResponse<PagedResponse<CategoryModel[]>>>> => {
        return await apiClient.get(`${END_POINT}`);
    },

    postCategory: async (
        data: Omit<CategoryModel, "id">
    ): Promise<AxiosResponse<ApiResponse<CategoryModel>>> => {
        return await apiClient.post(`${END_POINT}`, data);
    },

    putCategory: async (
        data: CategoryModel
    ): Promise<AxiosResponse<ApiResponse<CategoryModel>>> => {
        return await apiClient.put(`${END_POINT}/${data.id}`, data);
    },

    deleteCategory: async (
        id: number
    ): Promise<AxiosResponse<ApiResponse<CategoryModel>>> => {
        return await apiClient.delete(`${END_POINT}/${id}`);
    },
};
