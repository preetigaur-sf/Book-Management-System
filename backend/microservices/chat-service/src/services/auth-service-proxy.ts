export interface UserPermission {
  userId: number;
  roleId: number;
  permissions: string[];
}

export interface AuthServiceProxy {
  getUserPermission(
    authorization: string,
  ): Promise<UserPermission>;
}