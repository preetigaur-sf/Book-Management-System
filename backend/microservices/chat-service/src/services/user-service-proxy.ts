export interface UserServiceUser {
  id: number;
  first_name: string;
  last_name?: string;
  email: string;
  role_id: number;
}

export interface UserServiceProxy {
  getUsers(authorization: string): Promise<UserServiceUser[]>;
}
