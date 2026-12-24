import type { AxiosResponse } from "axios";
import apiClient from "../api/apiClient";
import type { ApiResponse } from "../api/apiResponse";
import type { PagedResponse } from "../api/pageResponse";
import type { WishlistsModel } from "../model/WishlistsModel";

const END_POINT = "Wishlist";

export const WishlistsService = {
    getWishlists: async (
        page: number,
        pageSize: number
    ): Promise<AxiosResponse<ApiResponse<PagedResponse<WishlistsModel>>>> => {
        return await apiClient.get(`${END_POINT}?page=${page}&pageSize=${pageSize}`);
    },

    getWishlistsAll: async (): Promise<AxiosResponse<ApiResponse<WishlistsModel[]>>> => {
        return await apiClient.get(`${END_POINT}/all`);
    },

    getMyWishlists: async (): Promise<AxiosResponse<ApiResponse<WishlistsModel[]>>> => {
        return await apiClient.get(`${END_POINT}/my`);
    },

    addMyWishlist: async (
        productId: number
    ): Promise<AxiosResponse<ApiResponse<WishlistsModel>>> => {
        return await apiClient.post(`${END_POINT}/my`, { productId });
    },

    removeMyWishlist: async (
        productId: number
    ): Promise<AxiosResponse<ApiResponse<boolean>>> => {
        return await apiClient.delete(`${END_POINT}/my/${productId}`);
    },

    postWishlists: async (
        data: Omit<WishlistsModel, "id">
    ): Promise<AxiosResponse<ApiResponse<WishlistsModel>>> => {
        return await apiClient.post(`${END_POINT}`, data);
    },

    putWishlists: async (
        data: WishlistsModel
    ): Promise<AxiosResponse<ApiResponse<WishlistsModel>>> => {
        return await apiClient.put(`${END_POINT}/${data.id}`, data);
    },

    deleteWishlists: async (
        id: number
    ): Promise<AxiosResponse<ApiResponse<boolean>>> => {
        return await apiClient.delete(`${END_POINT}/${id}`);
    },
};
