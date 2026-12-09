import {inject} from '@loopback/core';
import {UserServiceProxy} from './user-service-proxy';
import {JwtService} from './jwt.service';
import {HttpErrors} from '@loopback/rest';
import * as bcrypt from 'bcrypt';
import {RefreshTokenService} from './refresh-token.service';
import {RevokedToken, RevokedTokenRepository} from '@sourceloop/core';
import {RoleRepository} from '../repositories/role.repository';

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expireIn: string;
}

export class AuthService {
  constructor(
    @inject('services.UserService')
    private userService: UserServiceProxy,

    @inject('services.JwtService')
    private jwtService: JwtService,

    @inject('services.RefreshTokenService')
    private refreshTokenService: RefreshTokenService,

    @inject('repositories.RevokedTokenRepository')
    private revokedTokenRepository: RevokedTokenRepository,

    @inject('repositories.RoleRepository')
    private roleRepository: RoleRepository,
  ) {}

  async loginUser(email: string, password: string): Promise<LoginResponse> {
    const user = await this.userService.findUserByEmail(email);

    if (!user) {
      throw new HttpErrors.Unauthorized('email is invalid');
    }

    const verifiedPassword = await bcrypt.compare(password, user.password);

    if (!verifiedPassword) {
      throw new HttpErrors.Unauthorized('password is invalid');
    }

    const previousTokens =
      await this.refreshTokenService.getRefreshTokensByUserId(String(user.id));

    let index = 0;

    while (index < previousTokens.length) {
      const token = previousTokens[index];

      const expiryTimestamp = this.jwtService.getAccessTokenExpiry(
        token.accessToken,
      );

      if (expiryTimestamp !== null) {
        const currentTimestamp = Date.now() / 1000;

        const ttl = Math.floor((expiryTimestamp - currentTimestamp) * 1000);

        if (ttl > 0) {
          await this.revokedTokenRepository.set(
            token.accessToken,
            new RevokedToken({token: token.accessToken}),
            {ttl},
          );
        }
      }

      await this.refreshTokenService.deleteRefreshToken(token.refreshToken);

      index++;
    }

    const accessToken = this.jwtService.generateAccessToken({
      userId: user.id,
      roleId: user.role_id,
    });

    const refreshToken = await this.refreshTokenService.generateRefreshToken();

    await this.refreshTokenService.saveRefreshToken(
      refreshToken,
      String(user.id),
      user.email,
      accessToken,
    );

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expireIn: process.env.JWT_EXPIRES_IN || '15m',
    };
  }

  async refreshAccessToken(refreshToken: string): Promise<LoginResponse> {
    const refreshTokenData =
      await this.refreshTokenService.getRefreshToken(refreshToken);

    if (!refreshTokenData) {
      throw new HttpErrors.Unauthorized('invalid or expired refresh token');
    }

    const user = await this.userService.findUserByEmail(
      refreshTokenData.username,
    );

    if (!user) {
      throw new HttpErrors.Unauthorized('invalid user');
    }

    const accessToken = this.jwtService.generateAccessToken({
      userId: user.id,
      roleId: user.role_id,
    });

    const newRefreshToken =
      await this.refreshTokenService.generateRefreshToken();

    await this.refreshTokenService.saveRefreshToken(
      newRefreshToken,
      String(user.id),
      user.email,
      accessToken,
    );

    await this.refreshTokenService.deleteRefreshToken(refreshToken);

    return {
      accessToken,
      refreshToken: newRefreshToken,
      tokenType: 'Bearer',
      expireIn: process.env.JWT_EXPIRES_IN || '15m',
    };
  }

  async logoutUser(accessToken: string, refreshToken: string): Promise<void> {
    const refreshTokenData =
      await this.refreshTokenService.getRefreshToken(refreshToken);

    if (!refreshTokenData) {
      throw new HttpErrors.Unauthorized('Invalid or expired refresh token');
    }

    if (refreshTokenData.accessToken !== accessToken) {
      throw new HttpErrors.Unauthorized('Tokens do not match');
    }

    const expiryTimestamp = this.jwtService.getAccessTokenExpiry(accessToken);

    if (expiryTimestamp !== null) {
      const currentTimestamp = Date.now() / 1000;

      const ttl = parseInt(
        String((expiryTimestamp - currentTimestamp) * 1000),
        10,
      );

      if (ttl > 0) {
        await this.revokedTokenRepository.set(
          accessToken,
          new RevokedToken({token: accessToken}),
          {ttl},
        );
      }
    }

    await this.refreshTokenService.deleteRefreshToken(refreshToken);
  }

  async getUserPermission(roleId: number): Promise<{
    roleId: number;
    permissions: string[];
  }> {
    const role = await this.roleRepository.findById(roleId);

    return {
      roleId: role.id!,
      permissions: role.permissions ?? [],
    };
  }
}
