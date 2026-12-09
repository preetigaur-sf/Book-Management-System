export interface AuthServiceProxy{
    getUserPermissions(
        authorization:string,
    ):Promise<UserPermission>;
}

export interface UserPermission{
    userId:number;
    roleId:number;
    permissions:string[];
}