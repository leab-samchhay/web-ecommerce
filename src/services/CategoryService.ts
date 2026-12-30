import type { AxiosResponse } from "axios";
import apiClient from "../api/apiClient";
import type { ApiResponse } from "../api/apiResponse";
import type { PagedResponse } from "../api/pageResponse";
import type { CategoryModel, CategoryPayload } from "../model/CategoryModel";

const END_POINT = "category";

const buildCategoryFormData = (data: CategoryPayload): FormData => {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("slug", data.slug);
    formData.append("description", data.description ?? "");
    formData.append("isActive", String(Boolean(data.isActive)));

    if (data.cateImage instanceof Blob) {
        const fileName =
            data.cateImage instanceof File ? data.cateImage.name : "category.png";
        formData.append("cateImage", data.cateImage, fileName);
    }

    return formData;
};

export const CategoryService = {
    getCategory: async (
        page: number,
        pageSize: number
    ): Promise<AxiosResponse<ApiResponse<PagedResponse<CategoryModel>>>> => {
        return await apiClient.get(`${END_POINT}?page=${page}&pageSize=${pageSize}`);
    },

    getCategoryAll: async (): Promise<AxiosResponse<ApiResponse<CategoryModel[]>>> => {
        return await apiClient.get(`${END_POINT}/all`);
    },

    postCategory: async (
        data: CategoryPayload
    ): Promise<AxiosResponse<ApiResponse<CategoryModel>>> => {
        const formData = buildCategoryFormData(data);
        return await apiClient.post(`${END_POINT}`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
    },

    putCategory: async (
        id: number,
        data: CategoryPayload
    ): Promise<AxiosResponse<ApiResponse<CategoryModel>>> => {
        const formData = buildCategoryFormData(data);
        return await apiClient.put(`${END_POINT}/${id}`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
    },

    deleteCategory: async (
        id: number
    ): Promise<AxiosResponse<ApiResponse<CategoryModel>>> => {
        return await apiClient.delete(`${END_POINT}/${id}`);
    },
};
