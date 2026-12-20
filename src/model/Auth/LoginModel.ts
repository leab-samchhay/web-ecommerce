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

export interface LoginResponsModel {
    user : AuthUserResponsModel;
    token : string;
    refreshToken : string;
    role : RoleModel;
}

export interface ProfileResponseModel {
  userId: string;
  username: string;
  email: string;
  fullName: string;
  roles: string[];
}