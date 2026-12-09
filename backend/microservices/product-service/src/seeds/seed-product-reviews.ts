import dotenv from 'dotenv';
import {ProductServiceApplication} from '../application';
import {ProductRepository} from '../repositories/product.repository';
import {ProductReviewRepository} from '../repositories/product-review.repository';
import {AuthServiceProxy} from '../services/auth-service-proxy';
import {UserServiceProxy} from '../services/user-service-proxy';
import {seedProductReviews} from './product-review.seed';

dotenv.config();

async function seed() {
  const app = new ProductServiceApplication();

  try {
    await app.boot();
    await app.start();

    const reviewRepository = await app.getRepository(
      ProductReviewRepository,
    );

    const productRepository = await app.getRepository(
      ProductRepository,
    );

    const authService = await app.get<AuthServiceProxy>(
      'services.AuthServiceProxy',
    );

    const userService = await app.get<UserServiceProxy>(
      'services.UserServiceProxy',
    );

    const email = process.env.PRODUCT_REVIEW_SEED_EMAIL;
    const password = process.env.PRODUCT_REVIEW_SEED_PASSWORD;

    if (!email || !password) {
      throw new Error(
        'Product review seed credentials are missing in .env',
      );
    }

    console.log('Logging in to Authentication Service...');

    const login = await authService.login(email, password);
    const authorization = `${login.tokenType} ${login.accessToken}`;

    console.log('Fetching users from User Service...');

    const users = await userService.getUsers(authorization);

    console.log(`Fetched ${users.length} users.`);

    await seedProductReviews(
      reviewRepository,
      productRepository,
      users,
    );

    console.log('Product review seeding completed.');
  } catch (error) {
    console.error('Product review seeding failed:', error);
    process.exitCode = 1;
  } finally {
    await app.stop();
  }
}

seed();