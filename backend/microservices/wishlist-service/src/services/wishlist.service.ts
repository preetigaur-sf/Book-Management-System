import {inject} from '@loopback/core';
import {WishlistRepository} from '../repositories/wishlist.repository';
import {ProductServiceProxy} from './product-service-proxy';
import {Wishlist} from '../models/wishlist.model';

export class WishlistService {
  constructor(
    @inject('repository.WishlistRepository')
    private wishlistRepository: WishlistRepository,

    @inject('services.ProductServiceProxy')
    private productServiceProxy: ProductServiceProxy,
  ) {}

  async addToWishlist(
    userId: number,
    productId: number,
    authorization: string,
  ) {
    const product = await this.productServiceProxy.getProductById(
      productId,
      authorization,
    );

    if (!product) {
      throw new Error('Product not found');
    }

    const existingWishlistItem = await this.wishlistRepository.findOne({
      where: {
        user_id: userId,
        product_id: productId,
      },
    });
    if (existingWishlistItem) {
      return {
        message: 'Product already in Wishlist',
        Wishlist: existingWishlistItem,
      };
    }

    const wishlistItem = await this.wishlistRepository.create({
      user_id: userId,
      product_id: productId,
    });
    return {
      message: 'Product added to Wishlist Successfully',
      Wishlist: wishlistItem,
      product,
    };
  }

  async getWishlist(userId: number, authorization: string) {
    const wishlistItems = await this.wishlistRepository.find({
      where: {
        user_id: userId,
      },
    });

    const wishlistWithProducts = [];

    for (const item of wishlistItems) {
      const product = await this.productServiceProxy.getProductById(
        item.product_id,
        authorization,
      );

      wishlistWithProducts.push({
        ...item,
        product,
      });
    }
    return wishlistWithProducts;
  }

  async removeFromWishlist(userId:number,wishlistId:number){
    const wishlistItem = await this.wishlistRepository.findOne({
        where:{
            id:wishlistId,
            user_id:userId,
        },
    });
    if(!wishlistItem){
        return{
            message:"Product not found in wishlist",
        };
    }

    await this.wishlistRepository.deleteById(wishlistItem.id);
    return {
        message:"Product Removed from wishlist",
    };
  }
}
