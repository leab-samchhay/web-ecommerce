import apiClient from "../api/apiClient";
import type { ApiResponse } from "../api/apiResponse";
import type { AddCartItemPayload } from "../model/Cart";

export const CartApiService = {
    addToCart: async (payload: AddCartItemPayload) => {
        const res = await apiClient.post<ApiResponse<{ id: number }>>(
            "CartItem/add",
            payload
        );
        return res.data;
    },

    viewCartByUser: async (userId: string) => {
        const res = await apiClient.get<ApiResponse<unknown>>(
            `CartItem/user/${userId}`
        );
        return res.data;
    },
};