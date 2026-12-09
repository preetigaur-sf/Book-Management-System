import {inject, injectable} from '@loopback/core';
import * as jwt from 'jsonwebtoken';
import {JwtPayload} from 'jsonwebtoken';

export interface AccessToken {
  userId: number;
  roleId: number;
}

@injectable()
export class JwtService {
  private readonly jwtSecret: string;
  private readonly expiresIn: jwt.SignOptions['expiresIn'];

  constructor() {
    this.jwtSecret = process.env.JWT_SECRET ?? '';

    this.expiresIn = (process.env.JWT_EXPIRES_IN ||
      '15m') as jwt.SignOptions['expiresIn'];

    if (!this.jwtSecret) {
      throw new Error('JWT_SECRET is not configured');
    }
  }

  generateAccessToken(payload: AccessToken): string {
    return jwt.sign(payload, this.jwtSecret, {
      expiresIn: this.expiresIn,
      algorithm: 'HS256',
    });
  }

  verifyAccessToken(token: string): AccessToken {
    const decoded = jwt.verify(token, this.jwtSecret, {
      algorithms: ['HS256'],
    });

    if (
      typeof decoded === 'string' ||
      typeof decoded.userId !== 'number' ||
      typeof decoded.roleId !== 'number'
    ) {
      throw new Error('Invalid access token payload');
    }

    return {
      userId: decoded.userId,
      roleId: decoded.roleId,
    };
  }

  getAccessTokenExpiry(token: string): number | null {
    try {
      const decoded = jwt.verify(token, this.jwtSecret, {
        algorithms: ['HS256'],
      }) as JwtPayload;

      if (typeof decoded.exp !== 'number') {
        return null;
      }

      return decoded.exp;
    } catch (error) {
      if (
        error instanceof jwt.TokenExpiredError ||
        error instanceof jwt.JsonWebTokenError
      ) {
        return null;
      }

      throw error;
    }
  }
}
