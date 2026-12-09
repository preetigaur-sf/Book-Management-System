export interface UserServiceProxy{
    findUserByEmail(email:string):Promise<UserResponse>
}

export interface UserResponse{
    id:number;
    first_name:string;
    last_name?:string;
    email:string;
    password:string;
    role_id:number;
    permissions?:string[];
}