import {inject, injectable} from '@loopback/core';
import {HttpErrors} from '@loopback/rest';
import {VerifyFunction} from 'loopback4-authentication';

import {TokenService} from '../services/token-service';
import {TokenServiceBindings} from '../keys';
import {RevokedTokenRepository} from '@sourceloop/authentication-service';

@injectable()
export class BearerTokenVerifierProvider {
  constructor(
    @inject(TokenServiceBindings.TOKEN_SERVICE)
    private tokenService: TokenService,

    @inject('repositories.RevokedTokenRepository')
    private revokedTokenRepository: RevokedTokenRepository,
  ) {}

  value(): VerifyFunction.BearerFn {
    console.log('LOG 1: Bearer verifier provider initialized');
    return async token => {
 
       console.log('LOG 2: Bearer verifier callback invoked');
      try {
        const userProfile = await this.tokenService.verifyToken(token);
        console.log('LOG 3: JWT verified, user ID:', userProfile.id);

        const revokedToken = await this.revokedTokenRepository.get(token);
        console.log('4. Revoked-token lookup completed:', !!revokedToken);

    
        if (revokedToken) {
          throw new HttpErrors.Unauthorized('Token has been revoked');
        }

        const authUser = {
          id: userProfile.id,
          username: userProfile.name ?? '',
          role: userProfile.role,
          permissions: userProfile.permissions ?? [],
        };
        
        return authUser;
      } catch (error) {
        console.error('Bearer token verification failed:', error);
        throw new HttpErrors.Unauthorized('Invalid or expired token.');
      }
    };
  }
}
