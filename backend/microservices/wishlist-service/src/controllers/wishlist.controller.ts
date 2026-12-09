import {authenticate} from 'loopback4-authentication';
import {authorize} from 'loopback4-authorization';
import {STRATEGY} from 'loopback4-authentication';
import {inject} from '@loopback/core';
import {
  HttpErrors,
  param,
  post,
  get,
  del,
  requestBody,
  RestBindings,
} from '@loopback/rest';
import {Request} from 'express';

import {WishlistService} from '../services/wishlist.service';
import {AuthServiceProxy} from '../services/auth-service-proxy';

export class WishlistController {
  constructor(
    @inject('services.WishlistService')
    private wishlistService: WishlistService,

    @inject('services.AuthServiceProxy')
    private authServiceProxy: AuthServiceProxy,

    @inject(RestBindings.Http.REQUEST)
    private request: Request,
  ) {}

  private getAuthorization(): string {
    const authorization = this.request.headers.authorization;

    if (!authorization) {
      throw new HttpErrors.Unauthorized('Authorization header is missing');
    }

    return authorization;
  }

  private async getUserId(): Promise<number> {
    const authorization = this.getAuthorization();

    const userPermissions =
      await this.authServiceProxy.getUserPermissions(authorization);

    if (
      userPermissions.userId === null ||
      userPermissions.userId === undefined
    ) {
      throw new HttpErrors.Unauthorized('User ID not found');
    }

    return Number(userPermissions.userId);
  }

  @authenticate(STRATEGY.BEARER)
  @authorize({permissions: ['wishlist:CreateWishlist']})
  @post('/wishlists')
  async addToWishlist(
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              product_id: {type: 'number'},
            },
            required: ['product_id'],
          },
        },
      },
    })
    body: {
      product_id: number;
    },
  ) {
    const userId = await this.getUserId();
    const authorization = this.getAuthorization();

    return this.wishlistService.addToWishlist(
      userId,
      body.product_id,
      authorization,
    );
  }

  @authenticate(STRATEGY.BEARER)
  @authorize({permissions: ['wishlist:GetWishlist']})
  @get('/wishlists')
  async getWishlist() {
    const userId = await this.getUserId();
    const authorization = this.getAuthorization();

    return this.wishlistService.getWishlist(userId, authorization);
  }

  @authenticate(STRATEGY.BEARER)
  @authorize({permissions: ['wishlist:DeleteWishlist']})
  @del('/wishlists/{productId}')
  async removeFromWishlist(@param.path.number('productId') productId: number) {
    const userId = await this.getUserId();

    return this.wishlistService.removeFromWishlist(userId, productId);
  }
}
