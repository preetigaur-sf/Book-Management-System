
import {inject} from '@loopback/core';
import {Count, Entity,Filter, Where} from '@loopback/repository';

import {ProductReviewRepository} from '../repositories/product-review.repository';
import {ProductReview} from '../models/product-review.model';
import {UserServiceProxy} from './user-service-proxy';
import {ProductRepository} from '../repositories/product.repository';

export type ProductReviewWithDetails = Omit<
  ProductReview,
  keyof Entity
> & {
  productName: string;
  userName: string;
};
export class ProductReviewService {
  constructor(
    @inject('repositories.ProductReviewRepository')
    private productReviewRepository: ProductReviewRepository,

    @inject('services.UserServiceProxy')
    private userServiceProxy: UserServiceProxy,

    @inject('repositories.ProductRepository')
    private productRepository: ProductRepository,
  ) {}

  async createProductReview(
    productReview: Omit<ProductReview, 'id'>,
    authorization: string,
  ): Promise<ProductReview> {
    await this.userServiceProxy.getUserById(
      productReview.user_id,
      authorization,
    );

    return this.productReviewRepository.create(productReview);
  }

  async findProductReviews(
    filter: Filter<ProductReview> | undefined,
    authorization: string,
  ): Promise<ProductReviewWithDetails[]> {
    const reviews = await this.productReviewRepository.find(filter);

    const [products, users] = await Promise.all([
      this.productRepository.find(),
      this.userServiceProxy.getUsers(authorization),
    ]);

    const productMap = new Map(
      products.map(product => [product.id, product.name]),
    );

    const userMap = new Map(
      users.map(user => [
        user.id,
        `${user.first_name} ${user.last_Name ?? ''}`.trim(),
      ]),
    );

    return reviews.map(review => ({
      ...review,
      productName: productMap.get(review.product_id) ?? 'N/A',
      userName: userMap.get(review.user_id) ?? 'N/A',
    }));
  }

  async findProductReviewById(id: number): Promise<ProductReview> {
    return this.productReviewRepository.findById(id);
  }

  async updateProductReviewById(
    id: number,
    productReview: Partial<ProductReview>,
  ): Promise<void> {
    await this.productReviewRepository.updateById(id, productReview);
  }

  async deleteProductReviewById(id: number): Promise<void> {
    await this.productReviewRepository.deleteById(id);
  }

  async countProductReviews(where?: Where<ProductReview>): Promise<Count> {
    return this.productReviewRepository.count(where);
  }
}
