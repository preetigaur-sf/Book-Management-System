import {inject} from '@loopback/core';
import {post, requestBody, response, getModelSchemaRef} from '@loopback/rest';
import {authorize} from 'loopback4-authorization';
import {LoginRequest} from '../models/login-request.model';
import {RefreshTokenRequest} from '../models/refresh-token-request.model';
import {LogoutRequest} from '../models/logout-request.model';
import {authenticate, STRATEGY} from 'loopback4-authentication';
import {get} from '@loopback/rest';
import {SecurityBindings, UserProfile} from '@loopback/security';
import {AuthService, LoginResponse} from '../services/auth.service';
export class AuthController {
  constructor(
    @inject('services.AuthService')
    private authService: AuthService,
  ) {}

  @post('/auth/login')
  @response(200, {
    description: 'User login successful',
    content: {
      'application/json': {
        schema: {
          type: 'object',
          properties: {
            accessToken: {type: 'string'},
            refreshToken: {type: 'string'},
            tokenType: {type: 'string'},
            expireIn: {type: 'string'},
          },
        },
      },
    },
  })
  async login(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(LoginRequest),
        },
      },
    })
    data: LoginRequest,
  ): Promise<LoginResponse> {
    return this.authService.loginUser(data.email, data.password);
  }

  @post('/auth/refresh-token')
  @response(200, {
    description: 'access token refreshed successfully',
    content: {
      'application/json': {
        schema: {
          type: Object,
          properties: {
            accessToken: {type: 'string'},
            refreshToken: {type: 'string'},
            tokenType: {type: 'string'},
            expireIn: {type: 'string'},
          },
        },
      },
    },
  })
  async refreshToken(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(RefreshTokenRequest),
        },
      },
    })
    data: RefreshTokenRequest,
  ): Promise<LoginResponse> {
    return this.authService.refreshAccessToken(data.refreshToken);
  }

  @authenticate(STRATEGY.BEARER)
  @authorize({permissions: ['*']})
  @post('/auth/logout', {
    security: [{HTTPBearer: []}],
    responses: {
      '200': {
        description: 'User logout successfully',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                message: {type: 'string'},
              },
            },
          },
        },
      },
    },
  })
  async logout(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(LogoutRequest),
        },
      },
    })
    data: LogoutRequest,
  ): Promise<{message: string}> {
    await this.authService.logoutUser(data.accessToken, data.refreshToken);
    return {
      message: 'Logout successful',
    };
  }

  @authenticate(STRATEGY.BEARER)
  @get('/auth/me/permissions', {
    security: [{HTTPBearer: []}],
    responses: {
      '200': {
        description: 'Authenticated user permissions',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                userId: {type: 'number'},
                roleId: {type: 'number'},
                permissions: {
                  type: 'array',
                  items: {type: 'string'},
                },
              },
            },
          },
        },
      },
    },
  })
  async getMyPermissions(
    @inject(SecurityBindings.USER) currentUser: UserProfile,
  ): Promise<{
    userId: number;
    roleId: number;
    permissions: string[];
  }> {
    const userId = Number(currentUser.id);
    const roleId = Number(currentUser.roleId);

    if (!Number.isInteger(userId) || userId <= 0) {
      throw new Error('Invalid authenticated user');
    }

    if (!Number.isInteger(roleId) || roleId <= 0) {
      throw new Error('Invalid authenticated user role');
    }

    const userPermissions = await this.authService.getUserPermission(roleId);

    return {
      userId,
      ...userPermissions,
    };
  }
}
