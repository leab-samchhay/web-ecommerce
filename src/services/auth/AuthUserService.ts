import type { AxiosResponse } from "axios";
import apiClient from "../../api/apiClient";
import type { ApiResponse } from "../../api/apiResponse";
import type { PagedResponse } from "../../api/pageResponse";
import type { AuthUserResponsModel } from "../../model/Auth/AuthUserResponsModel";
import type {
  LoginRequestModel,
  LoginResponseModel,
  ProfileResponseModel,
} from "../../model/Auth/LoginModel";
import type { RegisterRequestModel } from "../../model/Auth/RegisterModel";

const END_POINT = "Auth";

export const AuthUserService = {
  getUserByPage: async (
    page: number,
    pageSize: number
  ): Promise<AxiosResponse<ApiResponse<PagedResponse<AuthUserResponsModel>>>> => {
    return await apiClient.get(
      `${END_POINT}/page?page=${page}&pageSize=${pageSize}`
    );
  },

  getUserAll: async (): Promise<
    AxiosResponse<ApiResponse<AuthUserResponsModel[]>>
  > => {
    return await apiClient.get(`${END_POINT}`);
  },

  login: async (
    data: LoginRequestModel
  ): Promise<AxiosResponse<ApiResponse<LoginResponseModel>>> => {
    return await apiClient.post(`${END_POINT}/login`, data);
  },

  register: async (
    data: RegisterRequestModel
  ): Promise<AxiosResponse<ApiResponse<AuthUserResponsModel>>> => {
    return await apiClient.post(`${END_POINT}/register`, data);
  },

  logout: async (
    refreshToken: string
  ): Promise<AxiosResponse<ApiResponse<unknown>>> => {
    return await apiClient.post(`${END_POINT}/logout`, { refreshToken });
  },

  getProfile: async (): Promise<
    AxiosResponse<ApiResponse<ProfileResponseModel>>
  > => {
    return await apiClient.get(`${END_POINT}/getProfile`);
  },
};
