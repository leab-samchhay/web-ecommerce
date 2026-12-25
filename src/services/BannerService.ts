import type { AxiosResponse } from "axios";
import apiClient from "../api/apiClient";
import type { ApiResponse } from "../api/apiResponse";
import type { PagedResponse } from "../api/pageResponse";
import type { BannerModel, BannerPayload } from "../model/BannerModel";

const END_POINT = "Banner";

const buildBannerFormData = (data: BannerPayload): FormData => {
  const formData = new FormData();
  formData.append("title", data.title);
  formData.append("displayOrder", String(data.displayOrder ?? 0));
  formData.append("isActive", String(Boolean(data.isActive)));

  if (data.badge) formData.append("badge", data.badge);
  if (data.description) formData.append("description", data.description);
  if (data.imageAlt) formData.append("imageAlt", data.imageAlt);
  if (data.linkUrl) formData.append("linkUrl", data.linkUrl);
  if (data.buttonText) formData.append("buttonText", data.buttonText);
  if (data.bgGradient) formData.append("bgGradient", data.bgGradient);
  if (data.imageUrl) formData.append("imageUrl", data.imageUrl);

  if (data.imageFile instanceof Blob) {
    const fileName =
      data.imageFile instanceof File ? data.imageFile.name : "banner.png";
    formData.append("imageFile", data.imageFile, fileName);
  }

  return formData;
};

export const BannerService = {
  getBanners: async (
    page = 1,
    pageSize = 10
  ): Promise<AxiosResponse<ApiResponse<PagedResponse<BannerModel>>>> => {
    return await apiClient.get(`${END_POINT}?page=${page}&pageSize=${pageSize}`);
  },

  getAllBanners: async (): Promise<
    AxiosResponse<ApiResponse<BannerModel[]>>
  > => {
    return await apiClient.get(`${END_POINT}/all`);
  },

  getActiveBanners: async (): Promise<
    AxiosResponse<ApiResponse<BannerModel[]>>
  > => {
    return await apiClient.get(`${END_POINT}/active`);
  },

  postBanner: async (
    data: BannerPayload
  ): Promise<AxiosResponse<ApiResponse<BannerModel>>> => {
    const formData = buildBannerFormData(data);
    return await apiClient.post(END_POINT, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  putBanner: async (
    id: number,
    data: BannerPayload
  ): Promise<AxiosResponse<ApiResponse<BannerModel>>> => {
    const formData = buildBannerFormData(data);
    return await apiClient.put(`${END_POINT}/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  deleteBanner: async (
    id: number
  ): Promise<AxiosResponse<ApiResponse<boolean>>> => {
    return await apiClient.delete(`${END_POINT}/${id}`);
  },
};
