
import {inject, service} from '@loopback/core';
import {
  post,
  get,
  patch,
  del,
  param,
  requestBody,
  getModelSchemaRef,
  response,
  HttpErrors,
  Request,
  RestBindings,
} from '@loopback/rest';
import {authorize} from 'loopback4-authorization';
import {Cart} from '../models/cart.model';
import {AddToCartRequest} from '../models/add-to-cart-request.model';
import {UpdateCartRequest} from '../models/update-cart-request.model';
import {CartService} from '../services/cart.service';
import {AuthServiceProxy} from '../services/auth-service-proxy';

export class CartController {
  constructor(
    @service(CartService)
    public cartService: CartService,

    @inject('services.AuthServiceProxy')
    private authServiceProxy: AuthServiceProxy,
  ) {}

  private getAuthorization(request: Request): string {
    const authorization = request.headers.authorization;

    if (!authorization) {
      throw new HttpErrors.Unauthorized(
        'Authorization token is required',
      );
    }
    return authorization;
  }

  private async getCurrentUserId(
    authorization: string,
  ): Promise<number> {
    const userPermissions =
      await this.authServiceProxy.getUserPermissions(authorization);

    const userId = Number(userPermissions.userId);

    if (!Number.isInteger(userId) || userId <= 0) {
      throw new HttpErrors.Unauthorized('Invalid user identity');
    }

    return userId;
  }

  @authorize({permissions: ['cart:CreateCart']})
  @post('/cart/add')
  @response(200, {
    description: 'Add product to cart',
  })
  async addToCart(
    @inject(RestBindings.Http.REQUEST)
    request: Request,

    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(AddToCartRequest),
        },
      },
    })
    cartData: AddToCartRequest,
  ): Promise<object> {
    const authorization = this.getAuthorization(request);
    const userId = await this.getCurrentUserId(authorization);

    return this.cartService.addToCart(
      userId,
      cartData,
      authorization,
    );
  }

  @authorize({permissions: ['cart:ReadCart']})
  @get('/cart')
  @response(200, {
    description: 'Get logged-in user cart',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Cart, {
            includeRelations: true,
          }),
        },
      },
    },
  })
  async getCart(
    @inject(RestBindings.Http.REQUEST)
    request: Request,
  ) {
    const authorization = this.getAuthorization(request);
    const userId = await this.getCurrentUserId(authorization);

    return this.cartService.getCart(
      userId,
      authorization,
    );
  }

  @authorize({permissions: ['cart:UpdateCart']})
  @patch('/cart/update/{cartId}')
  @response(200, {
    description: 'Update cart quantity',
  })
  async updateCartQuantity(
    @inject(RestBindings.Http.REQUEST)
    request: Request,

    @param.path.number('cartId')
    cartId: number,

    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(UpdateCartRequest),
        },
      },
    })
    cartData: UpdateCartRequest,
  ): Promise<object> {
    const authorization = this.getAuthorization(request);
    const userId = await this.getCurrentUserId(authorization);

    return this.cartService.updateCartQuantity(
      userId,
      cartId,
      cartData,
      authorization,
    );
  }

  @authorize({permissions: ['cart:DeleteCart']})
  @del('/cart/remove/{cartId}')
  @response(200, {
    description: 'Remove product from cart',
  })
  async removeFromCart(
    @inject(RestBindings.Http.REQUEST)
    request: Request,

    @param.path.number('cartId')
    cartId: number,
  ): Promise<object> {
    const authorization = this.getAuthorization(request);
    const userId = await this.getCurrentUserId(authorization);

    return this.cartService.removeFromCart(
      userId,
      cartId,
    );
  }
}
