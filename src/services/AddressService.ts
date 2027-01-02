import apiClient from "../api/apiClient";
import type { ApiResponse } from "../api/apiResponse";
import type { AddressModel, AddressPayload } from "../model/AddressModel";

const END_POINT = "address";

export const AddressService = {
    getByPage: async (page = 1, pageSize = 10) => {
        const res = await apiClient.get<ApiResponse<unknown>>(
            `${END_POINT}?page=${page}&pageSize=${pageSize}`
        );
        return res.data;
    },

    getById: async (id: number) => {
        const res = await apiClient.get<ApiResponse<AddressModel>>(
            `${END_POINT}/${id}`
        );
        return res.data;
    },

    addAddress: async (payload: AddressPayload) => {
        const res = await apiClient.post<ApiResponse<AddressModel>>(
            END_POINT,
            payload
        );
        return res.data;
    },
};