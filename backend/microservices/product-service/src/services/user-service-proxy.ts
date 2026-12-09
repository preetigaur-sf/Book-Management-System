export interface UserServiceProxy {
  getUserById(
    id: number,
    authorization: string,
  ): Promise<UserDetails>;

  getUsers(
    authorization: string,
  ): Promise<UserDetails[]>;
}

export interface UserDetails {
  id: number;
  first_name: string;
  last_Name?: string;
  email: string;
  role_id: number;
  created_at?: string;
  updated_at?: string;
}