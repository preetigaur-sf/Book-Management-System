import {inject} from '@loopback/core';
import {HttpErrors} from '@loopback/rest';

import {User} from '../models/user.model';
import {UserRepository} from '../repositories/user.repository';
import {PasswordHasher} from './password-hasher';

export class UserService {
  constructor(
    @inject('repositories.UserRepository')
    private userRepository: UserRepository,

    @inject('services.PasswordHasher')
    private passwordHasher: PasswordHasher,
  ) {}

  async registerUser(user: User): Promise<User> {
    const existingUser = await this.userRepository.findOne({
      where: {email: user.email},
    });

    if (existingUser) {
      throw new HttpErrors.Conflict('Email Already Registered');
    }

    user.password = await this.passwordHasher.hashPassword(user.password);
    user.role_id = 2;

    return this.userRepository.create(user);
  }

  //get  user with  password hash for login verification
  async findUserByEmail(email: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: {email},
    });

    if (!user) {
      throw new HttpErrors.NotFound('User not found');
    }

    return user;
  }

  //get user by id for token validation
  async findUserById(id: number): Promise<User> {
    return this.userRepository.findById(id);
  }
}