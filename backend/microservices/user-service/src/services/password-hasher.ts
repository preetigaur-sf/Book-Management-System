export interface PasswordHasher {
  hashPassword(password: string): Promise<string>;
  comparePassword(
    providedPassword: string,
    storedPassword: string,
  ): Promise<boolean>;
}