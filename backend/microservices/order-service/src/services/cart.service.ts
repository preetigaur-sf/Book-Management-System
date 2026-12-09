import {BindingScope, inject, injectable} from '@loopback/core';
import {CartRepository} from '../repositories/cart.repository';
import {ProductServiceProxy} from './product-service-proxy';
import {AddToCartRequest} from '../models/add-to-cart-request.model';
import {HttpErrors} from '@loopback/rest';
import { UpdateCartRequest } from '../models/update-cart-request.model';

@injectable({scope: BindingScope.TRANSIENT})
export class CartService {
  constructor(
    @inject('repositories.CartRepository')
    public cartRepository: CartRepository,

    @inject('services.ProductServiceProxy')
    public productServiceProxy: ProductServiceProxy,
  ) {}

  async addToCart(
    userId: number,
    cartData: AddToCartRequest,
    authorization: string,
  ): Promise<object> {
    const product = await this.productServiceProxy.getProductById(
      cartData.product_id,
      authorization,
    );
    if (product.stock_quantity < cartData.quantity) {
      throw new HttpErrors.BadRequest(
        'Requested quantity is not available in stock',
      );
    }
    const existingCart = await this.cartRepository.findOne({
      where: {
        user_id: userId,
        product_id: cartData.product_id,
      },
    });

    if (existingCart) {
      const updateQuantity = existingCart.quantity + cartData.quantity;
      if (product.stock_quantity < updateQuantity) {
        throw new HttpErrors.BadRequest(
          'Requested quantity is not available in stock',
        );
      }

      await this.cartRepository.updateById(existingCart.id, {
        quantity: updateQuantity,
      });
      return {
        message: 'Cart updated successfully.',
      };
    }
    await this.cartRepository.create({
      user_id: userId,
      product_id: cartData.product_id,
      quantity: cartData.quantity,
    });

    return {
      message: 'Product added to cart successfully.',
    };
  }

  async getCart(userId: number, authorization: string) {
    const cartItems = await this.cartRepository.find({
      where: {
        user_id: userId,
      },
    });

    return Promise.all(
      cartItems.map(async cartItem => {
        const product = await this.productServiceProxy.getProductById(
          cartItem.product_id,
          authorization,
        );

        return {
          ...cartItem,
          product,
        };
      }),
    );
  }

  async updateCartQuantity(
    userId: number,
    cartId: number,
    cartData: UpdateCartRequest,
    authorization: string,
  ): Promise<object> {
    const cart = await this.cartRepository.findById(cartId);

    if (cart.user_id !== userId) {
      throw new HttpErrors.Forbidden(
        'You are not authorized to update this cart.',
      );
    }

    const product = await this.productServiceProxy.getProductById(
      cart.product_id,
      authorization,
    );

    if (cartData.quantity > product.stock_quantity) {
      throw new HttpErrors.BadRequest(
        'Requested quantity is not available in stock.',
      );
    }

    await this.cartRepository.updateById(cartId, {
      quantity: cartData.quantity,
    });

    return {
      message: 'Cart quantity updated successfully.',
    };
  }

  async removeFromCart(userId: number, cartId: number): Promise<object> {
    const cart = await this.cartRepository.findById(cartId);

    if (cart.user_id !== userId) {
      throw new HttpErrors.Forbidden(
        'You are not authorized to remove this cart item.',
      );
    }

    await this.cartRepository.deleteById(cartId);

    return {
      message: 'Product removed from cart successfully.',
    };
  }
}
