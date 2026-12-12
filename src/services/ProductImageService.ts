import apiClient from "../api/apiClient";
import type { ApiResponse } from "../api/apiResponse";
import type { PagedResponse } from "../api/pageResponse";
import type { ProductImageModel } from "../model/ProductImageModel";
import type { ProductImageRequiredModel } from "../model/ProductImageRequiredModel";

const END_POINT = "ProductImage";

const buildProductImageFormData = (data : ProductImageRequiredModel) : FormData =>{
    const formData = new FormData();

    formData.append("productId",String(data.productId));
    formData.append("isPrimary",String(data.isPrimary));

    if(data.imageUrl){
        formData.append("imageUrl",String(data.imageUrl));
    }

    return formData;
}

export const ProductImageService = {
    getProductImageBypage : async (page : number, pageSize : number) : Promise<ApiResponse <PagedResponse<ProductImageModel>>> => {
        return await apiClient.get(`${END_POINT}?page=${page}&pageSize=${pageSize}`);
    },

    getProductImageAll : async() : Promise <PagedResponse<ProductImageModel[]>> => {
        return await apiClient.get(`${END_POINT}/all`);
    },

    postProductImage : async(data : ProductImageRequiredModel) : Promise <ApiResponse<ProductImageModel>> => {
        const formData = buildProductImageFormData(data);
        return await apiClient.post(END_POINT,formData,{
            headers: {
                "Content-Type" : "multipart/form-data",
            },
        });
    },

    putProductImage : async(id : number, data : ProductImageRequiredModel) : Promise <ApiResponse<ProductImageModel>> =>{
        const formData = buildProductImageFormData(data);

        return await apiClient.put(`${END_POINT}/${id}`,formData,{
            headers: {
                "Content-Type" : "multipart/form-data"
            },
        });
    },

    deleteProductImage : async(id : number) : Promise <ApiResponse<ProductImageModel>> => {
        return await apiClient.delete(`${END_POINT}/${id}`);
    }
}
