export interface AuthServiceProxy {
  login(
    email: string,
    password: string,
  ): Promise<LoginResponse>;

  getUserPermissions(
    authorization: string,
  ): Promise<UserPermissions>;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expireIn: string;
}

export interface UserPermissions {
  userId: number;
  roleId: number;
  permissions: string[];
}