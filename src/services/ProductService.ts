import apiClient from "../api/apiClient";
import type { ApiResponse } from "../api/apiResponse";
import type { PagedResponse } from "../api/pageResponse";
import type { ProductModel } from "../model/ProductModel";

const END_POINT = "product";
export const ProductService = {
  
    getProduct : async(page : number, pageSize : number) : Promise<ApiResponse<PagedResponse<ProductModel>>> =>{
        return await apiClient.get(`${END_POINT}?page=${page}&pageSize=${pageSize}`);
    },

    getProductAll : async() : Promise<PagedResponse<ProductModel[]>> => {
        return await apiClient.get(`${END_POINT}/all`);
    },

    postProduct : async(data : Omit<ProductModel,"id">) : Promise <ApiResponse<ProductModel>> => {
        return await apiClient.post(`${END_POINT}`,data);
    },

    putProduct : async (data : ProductModel) : Promise <ApiResponse<ProductModel>> => {
        return await apiClient.put(`${END_POINT}/${data.id}`,data);
    },

    deleteProduct : async (id : number) : Promise <ApiResponse<ProductModel>> => {
        return await apiClient.delete(`${END_POINT}/${id}`);
    },


}
