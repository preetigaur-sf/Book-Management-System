export interface AuthServiceProxy{
    getUserPermission(
        authorization:string,
    ):Promise<UserPermission>;
}

export interface UserPermission{
    userId:number;
    roleId:number;
    permissions:string[];
}