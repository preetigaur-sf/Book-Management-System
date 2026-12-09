import {inject} from '@loopback/core';
import {RefreshTokenRepository} from '@sourceloop/authentication-service';
import {randomBytes} from 'crypto';

export class RefreshTokenService {
  private readonly refreshTokenExpireIn: number;
  private readonly millisecond = 1000;

  constructor(
    @inject('repositories.RefreshTokenRepository')
    private refreshTokenRepository: RefreshTokenRepository,
  ) {
    this.refreshTokenExpireIn = Number(
      process.env.REFRESH_TOKEN_EXPIRES_IN || 86400,
    );
  }

  async generateRefreshToken(): Promise<string> {
    const size = 32;
    return randomBytes(size).toString('hex');
  }

  async saveRefreshToken(
    refreshToken: string,
    userId: string,
    username: string,
    accessToken: string,
  ): Promise<void> {
    await this.refreshTokenRepository.set(
      refreshToken,
      {
        userId,
        username,
        accessToken,
      },
      {
        ttl: Number(this.refreshTokenExpireIn) * this.millisecond,
      },
    );
  }

  async getRefreshToken(refreshToken: string) {
    const refreshTokenData =
      await this.refreshTokenRepository.get(refreshToken);

    return refreshTokenData;
  }

  async deleteRefreshToken(refreshToken: string): Promise<void> {
    await this.refreshTokenRepository.delete(refreshToken);
  }

  async getRefreshTokensByUserId(userId: string) {
    const userTokens = [];

    const iterator = this.refreshTokenRepository.keys!({match: '*'})[
      Symbol.asyncIterator
    ]();

    let result = await iterator.next();

    while (!result.done) {
      const key = result.value;

      if (/^[a-f0-9]{64}$/i.test(key)) {
        const tokenData = await this.refreshTokenRepository.get(key);

        if (tokenData?.userId === userId) {
          userTokens.push({
            refreshToken: key,
            accessToken: tokenData.accessToken,
          });
        }
      }

      result = await iterator.next();
    }

    return userTokens;
  }
}
