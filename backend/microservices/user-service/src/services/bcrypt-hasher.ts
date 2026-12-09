import * as bcrypt from 'bcrypt';

import {PasswordHasher} from './password-hasher';

export class BcryptHasher implements PasswordHasher {
  private readonly rounds = 10;

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.rounds);
  }

  async comparePassword(
    providedPassword: string,
    storedPassword: string,
  ): Promise<boolean> {
    return bcrypt.compare(providedPassword, storedPassword);
  }
}