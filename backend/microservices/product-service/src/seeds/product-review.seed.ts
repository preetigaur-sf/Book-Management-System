import {faker} from '@faker-js/faker';
import {DataObject} from '@loopback/repository';
import { ProductReview } from '../models/product-review.model';
import { ProductRepository } from '../repositories/product.repository';
import {ProductReviewRepository} from '../repositories/product-review.repository';
import {UserDetails} from '../services/user-service-proxy';

export async function seedProductReviews(
  reviewRepository: ProductReviewRepository,
  productRepository: ProductRepository,
  users: UserDetails[],
): Promise<void> {
  const existingReviews = await reviewRepository.count();

  if (existingReviews.count > 0) {
    console.log('Product reviews already exist. Skipping seeding.');
    return;
  }

  const products = await productRepository.find();

  if (products.length === 0) {
    throw new Error('No products found. Seed products first.');
  }

  if (users.length === 0) {
    throw new Error('No users found in User Service.');
  }

  const reviews: DataObject<ProductReview>[] = [];

  for (const product of products) {
    const reviewCount = faker.number.int({
      min: 1,
      max: Math.min(5, users.length),
    });

    const selectedUsers = faker.helpers.arrayElements(
      users,
      reviewCount,
    );

    for (const user of selectedUsers) {
      reviews.push({
        user_id: user.id,
        product_id: product.id,
        rating: faker.number.int({min: 1, max: 5}),
        comment: faker.lorem.sentence(),
      });
    }
  }

  await reviewRepository.createAll(reviews);

  console.log(`Successfully seeded ${reviews.length} product reviews.`);
}