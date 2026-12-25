import type { AuthUserResponsModel } from "./AuthUserResponsModel";

export interface LoginRequestModel {
    username : string;
    password : string;
}

export interface RoleModel {
    id : string;
    name : string;
    normalizedName? : string;
}

export interface AuthUser extends AuthUserResponsModel {
  id?: string;
}

export interface LoginResponseModel {
    user: AuthUser;
    token: string;
    refreshToken: string;
    roles: RoleModel[];
}

export type LoginResponsModel = LoginResponseModel;

export interface ProfileResponseModel {
  userId: string;
  username: string;
  email: string;
  fullName: string;
  roles: string[];
}