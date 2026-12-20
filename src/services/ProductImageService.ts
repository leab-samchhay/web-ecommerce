import type { AxiosResponse } from "axios";
import apiClient from "../api/apiClient";
import type { ApiResponse } from "../api/apiResponse";
import type { PagedResponse } from "../api/pageResponse";
import type { ProductImageModel } from "../model/ProductImageModel";
import type { ProductImageRequiredModel } from "../model/ProductImageRequiredModel";

const END_POINT = "ProductImage";
const ASSET_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5023/api").replace(/\/api\/?$/, "");

export const resolveProductImageUrl = (imageUrl: File | string): string => {
    if (typeof imageUrl !== "string" || !imageUrl) {
        return "";
    }
    if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
        return imageUrl;
    }

    let cleanPath = imageUrl.replace(/^\/+/, "");
    if (cleanPath.startsWith("uploads/") && !cleanPath.startsWith("uploads/ProductImages/")) {
        cleanPath = cleanPath.replace(/^uploads\//, "uploads/ProductImages/");
    } else if (!cleanPath.includes("/")) {
        cleanPath = `uploads/ProductImages/${cleanPath}`;
    }

    return `${ASSET_BASE_URL}/${cleanPath}`;
};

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

export const extractApiErrorMessage = (err: unknown, fallback: string): string => {
    const axiosErr = err as {
        message?: string;
        response?: {
            data?:
                | {
                      message?: string;
                      title?: string;
                      errors?: Record<string, string[]>;
                  }
                | string;
        };
    };
    const data = axiosErr.response?.data;
    const validationErrors =
        data && typeof data === "object" && data.errors
            ? Object.values(data.errors).flat().join(" ")
            : "";

    return (
        (typeof data === "string" ? data : data?.message || validationErrors || data?.title) ||
        axiosErr.message ||
        fallback
    );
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
