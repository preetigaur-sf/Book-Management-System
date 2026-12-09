export interface UserPermission{
    userId:number;
    roleId:number;
    permissions:string[];
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expireIn: string;
}

export interface AuthServiceProxy{
    getUserPermissions(
        authorization:string,
    ):Promise<UserPermission>;

    login(
    email: string,
    password: string,
  ): Promise<LoginResponse>;
}