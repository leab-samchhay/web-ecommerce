import type { AxiosResponse } from "axios";
import apiClient from "../api/apiClient";
import type { ApiResponse } from "../api/apiResponse";
import type { PagedResponse } from "../api/pageResponse";
import type { ProductImageModel } from "../model/ProductImageModel";
import type { ProductImageRequiredModel } from "../model/ProductImageRequiredModel";

import {
    extractApiErrorMessage,
    resolveProductImageUrl,
} from "../utils/apiError";

export { extractApiErrorMessage, resolveProductImageUrl };

const END_POINT = "ProductImage";

export const fetchExistingImageAsFile = async (imageUrl: string): Promise<File | null> => {
    const resolvedUrl = resolveProductImageUrl(imageUrl);
    if (!resolvedUrl) return null;

    try {
        const response = await fetch(resolvedUrl);
        if (!response.ok) return null;
        const blob = await response.blob();
        const fileName = resolvedUrl.split("/").pop() || "image.png";
        return new File([blob], fileName, { type: blob.type || "image/png" });
    } catch {
        return null;
    }
};

const buildProductImageFormData = (data: ProductImageRequiredModel): FormData => {
    const formData = new FormData();

    formData.append("productId", String(data.productId));
    formData.append("isPrimary", String(data.isPrimary));

    if (data.imageUrl instanceof Blob) {
        const fileName = data.imageUrl instanceof File ? data.imageUrl.name : "image.png";
        formData.append("imageUrl", data.imageUrl, fileName);
    }

    return formData;
};

export const ProductImageService = {
    getProductImageBypage: async (
        page: number,
        pageSize: number
    ): Promise<AxiosResponse<ApiResponse<PagedResponse<ProductImageModel>>>> => {
        return await apiClient.get(`${END_POINT}?page=${page}&pageSize=${pageSize}`);
    },

    getProductImageAll: async (): Promise<AxiosResponse<ApiResponse<PagedResponse<ProductImageModel>>>> => {
        return await apiClient.get(`${END_POINT}/all`);
    },

    getProductByID: async (id : number): Promise<AxiosResponse<ApiResponse<PagedResponse<ProductImageModel>>>> => {
        return await apiClient.get(`${END_POINT}/${id}`);
    },

    postProductImage: async (
        data: ProductImageRequiredModel
    ): Promise<AxiosResponse<ApiResponse<ProductImageModel>>> => {
        const formData = buildProductImageFormData(data);
        return await apiClient.post(END_POINT, formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
    },

    putProductImage: async (
        data: ProductImageModel
    ): Promise<AxiosResponse<ApiResponse<ProductImageModel>>> => {
        const formData = buildProductImageFormData(data);

        return await apiClient.put(`${END_POINT}/${data.id}`, formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
    },

    deleteProductImage: async (
        id: number
    ): Promise<AxiosResponse<ApiResponse<ProductImageModel>>> => {
        return await apiClient.delete(`${END_POINT}/${id}`);
    },
};
