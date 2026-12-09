import {inject, Provider} from '@loopback/core';
import {IAuthUser, VerifyFunction} from 'loopback4-authentication';
import {JwtService} from '../services/jwt.service';
import {RevokedTokenRepository} from '@sourceloop/authentication-service';
import {HttpErrors} from '@loopback/rest';

export interface AuthenticatedUser extends IAuthUser {
  id: string;
  roleId: number;
}

export class BearerTokenVerifierProvider implements Provider<
  VerifyFunction.BearerFn<AuthenticatedUser>
> {
  constructor(
    @inject('services.JwtService')
    private jwtService: JwtService,

    @inject('repositories.RevokedTokenRepository')
    private revokedTokenRepository: RevokedTokenRepository,
  ) {}

  value(): VerifyFunction.BearerFn<AuthenticatedUser> {
    return async (accessToken: string): Promise<AuthenticatedUser> => {
      try {
        const userProfile = this.jwtService.verifyAccessToken(accessToken);
        const revokedToken = await this.revokedTokenRepository.get(accessToken);

        if (revokedToken) {
          throw new HttpErrors.Unauthorized('token has been revoked');
        }
        return {
          id: String(userProfile.userId),
          username: String(userProfile.userId),
          roleId: userProfile.roleId,
        };
      } catch (error) {
        throw new HttpErrors.Unauthorized(
          'invalid / expire / revoked access token',
        );
      }
    };
  }
}
