import apiClient from "../api/apiClient";
import type { ApiResponse } from "../api/apiResponse";
import type { PagedResponse } from "../api/pageResponse";
import type { CategoryModel } from "../model/CategoryModel";

const END_POINT = "Category";

export interface CategoryQueryParams {
    page: number;
    pageSize: number;
    search?: string;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    isActive?: boolean;
}

export type CategoryPayload = Omit<CategoryModel, "Id">;

type RawRecord = Record<string, unknown>;

const normalizeCategory = (raw: RawRecord): CategoryModel => ({
    Id: Number(raw.Id ?? raw.id ?? 0),
    Name: String(raw.Name ?? raw.name ?? ""),
    Slug: String(raw.Slug ?? raw.slug ?? ""),
    Description: String(raw.Description ?? raw.description ?? ""),
    IsActive: Boolean(raw.IsActive ?? raw.isActive ?? false),
});

const normalizeSingleResponse = (
    raw: ApiResponse<CategoryModel> | RawRecord
): ApiResponse<CategoryModel> => {
    const root = raw as RawRecord;
    const payload = (root.data ?? root.Data ?? {}) as RawRecord;

    return {
        success: Boolean(root.success ?? root.Success ?? true),
        statusCode: Number(root.statusCode ?? root.StatusCode ?? 200),
        message: String(root.message ?? root.Message ?? ""),
        data: normalizeCategory(payload),
    };
};

const normalizeBooleanResponse = (
    raw: ApiResponse<boolean> | RawRecord
): ApiResponse<boolean> => {
    const root = raw as RawRecord;

    return {
        success: Boolean(root.success ?? root.Success ?? true),
        statusCode: Number(root.statusCode ?? root.StatusCode ?? 200),
        message: String(root.message ?? root.Message ?? ""),
        data: Boolean(root.data ?? root.Data ?? false),
    };
};

const normalizePagedResponse = (
    raw: ApiResponse<PagedResponse<CategoryModel>> | RawRecord
): ApiResponse<PagedResponse<CategoryModel>> => {
    const root = raw as RawRecord;
    const payload = (root.data ?? root.Data ?? {}) as RawRecord;
    const items = payload.data ?? payload.Data;

    return {
        success: Boolean(root.success ?? root.Success ?? true),
        statusCode: Number(root.statusCode ?? root.StatusCode ?? 200),
        message: String(root.message ?? root.Message ?? ""),
        data: {
            pageNumber: Number(payload.pageNumber ?? payload.PageNumber ?? 1),
            pageSize: Number(payload.pageSize ?? payload.PageSize ?? 10),
            totalRecords: Number(payload.totalRecords ?? payload.TotalRecords ?? 0),
            totalPages: Number(payload.totalPages ?? payload.TotalPages ?? 0),
            data: Array.isArray(items)
                ? items.map((item) => normalizeCategory((item ?? {}) as RawRecord))
                : [],
        },
    };
};

export const CategoryService = {
    getCategories: async (
        query: CategoryQueryParams,
        signal?: AbortSignal
    ): Promise<ApiResponse<PagedResponse<CategoryModel>>> => {
        const params: Record<string, string | number | boolean> = {
            page: query.page,
            pageSize: query.pageSize,
        };

        if (query.search) {
            params.search = query.search;
        }
        if (query.sortBy) {
            params.sortBy = query.sortBy;
        }
        if (query.sortOrder) {
            params.sortOrder = query.sortOrder;
        }
        if (query.isActive !== undefined) {
            params.isActive = query.isActive;
        }

        const response = await apiClient.get<ApiResponse<PagedResponse<CategoryModel>>>(
            END_POINT,
            { params, signal }
        );

        return normalizePagedResponse(response.data);
    },

    createCategory: async (
        data: CategoryPayload
    ): Promise<ApiResponse<CategoryModel>> => {
        const response = await apiClient.post<ApiResponse<CategoryModel>>(END_POINT, data);
        return normalizeSingleResponse(response.data);
    },

    updateCategory: async (
        data: CategoryModel
    ): Promise<ApiResponse<CategoryModel>> => {
        const payload: CategoryPayload = {
            Name: data.Name,
            Slug: data.Slug,
            Description: data.Description,
            IsActive: data.IsActive,
        };
        const response = await apiClient.put<ApiResponse<CategoryModel>>(
            `${END_POINT}/${data.Id}`,
            payload
        );
        return normalizeSingleResponse(response.data);
    },

    deleteCategory: async (id: number): Promise<ApiResponse<boolean>> => {
        const response = await apiClient.delete<ApiResponse<boolean>>(
            `${END_POINT}/${id}`
        );
        return normalizeBooleanResponse(response.data);
    },
};
