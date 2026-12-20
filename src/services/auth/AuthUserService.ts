import type { AxiosResponse } from "axios";
import apiClient from "../../api/apiClient";
import type { ApiResponse } from "../../api/apiResponse";
import type { PagedResponse } from "../../api/pageResponse";
import type { AuthUserResponsModel } from "../../model/Auth/AuthUserResponsModel";
import type { LoginRequestModel } from "../../model/Auth/LoginModel";

const END_POINT = "Auth"
export const AuthUserService = {

    getUserByPage : async (page : number , pageSize : number ) : Promise<ApiResponse<PagedResponse<AuthUserResponsModel>>> => {
        return await apiClient.get(`${END_POINT}?page=${page}&pageSize=${pageSize}`);
    },

    getUserAll : async () : Promise<ApiResponse<AuthUserResponsModel[]>> => {
        return await apiClient.get(`${END_POINT}/all`);
    },

    login: async(data : LoginRequestModel) : Promise<AxiosResponse<ApiResponse<LoginRequestModel>>> => {
        return await apiClient.post(`${END_POINT}/login`,data);
    },

    logout: async (refreshToken: string): Promise<AxiosResponse<ApiResponse<unknown>>> => {
        return await apiClient.post(`${END_POINT}/logout`, { refreshToken });
    },

    getProfile: async () => {
        return await apiClient.get(`${END_POINT}/getProfile`);
    },

    

}
