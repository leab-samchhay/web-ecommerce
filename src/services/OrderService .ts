import apiClient from "../api/apiClient";
import type { ApiResponse } from "../api/apiResponse";
import type { OrderDetail, OrderSummary, PlaceOrderPayload, SettlePaymentPayload, UpdateOrderStatusPayload } from "../model/ModelOrders";

const END_POINT = "Order";

export const OrderService = {
    // 1. Customer ដាក់ Order (Checkout)
    placeOrder: async (payload: PlaceOrderPayload) => {
        const res = await apiClient.post<ApiResponse<OrderSummary>>(
            `${END_POINT}/place-order`,
            payload
        );
        return res.data;
    },

    // 2. Admin ទាញ Order ដែលកំពុងរង់ចាំ (Pending)
    getPendingOrders: async () => {
        const res = await apiClient.get<ApiResponse<OrderSummary[]>>(
            `${END_POINT}/admin/pending`
        );
        return res.data;
    },

    // 2b. Admin ទាញ Order ទាំងអស់ (អាច Filter តាម status)
    getAllOrdersForAdmin: async (status?: string) => {
        const query = status ? `?status=${encodeURIComponent(status)}` : "";
        const res = await apiClient.get<ApiResponse<OrderSummary[]>>(
            `${END_POINT}/admin/all${query}`
        );
        return res.data;
    },

    // 3. Customer ទាញប្រវត្តិ Order របស់ខ្លួន
    getOrdersByUserId: async (userId: string) => {
        const res = await apiClient.get<ApiResponse<OrderSummary[]>>(
            `${END_POINT}/user/${userId}`
        );
        return res.data;
    },

    // 4. មើលព័ត៌មានលម្អិត Order មួយ (Items, Payments, StatusHistories)
    getOrderById: async (id: number) => {
        const res = await apiClient.get<ApiResponse<OrderDetail>>(
            `${END_POINT}/${id}`
        );
        return res.data;
    },

    // 5. Admin បញ្ជាក់ Order (Confirm & កាត់ Stock)
    confirmOrder: async (id: number, payload: UpdateOrderStatusPayload) => {
        const res = await apiClient.put<ApiResponse<OrderSummary>>(
            `${END_POINT}/${id}/confirm`,
            payload
        );
        return res.data;
    },

    // 6. Admin ដាក់ដឹកជញ្ជូន (Ship)
    shipOrder: async (id: number, payload: UpdateOrderStatusPayload) => {
        const res = await apiClient.put<ApiResponse<OrderSummary>>(
            `${END_POINT}/${id}/ship`,
            payload
        );
        return res.data;
    },

    // 7. Customer ចុចទទួលទំនិញ (Receive -> Delivered)
    receiveOrder: async (id: number, payload: UpdateOrderStatusPayload) => {
        const res = await apiClient.put<ApiResponse<OrderSummary>>(
            `${END_POINT}/${id}/receive`,
            payload
        );
        return res.data;
    },

    // 8. បញ្ជាក់ការបង់ប្រាក់ (Settle Payment -> Paid / Completed)
    settlePayment: async (payload: SettlePaymentPayload) => {
        const res = await apiClient.post<ApiResponse<OrderSummary>>(
            `${END_POINT}/settle-payment`,
            payload
        );
        return res.data;
    },
};