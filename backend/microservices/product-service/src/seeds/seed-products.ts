import {ProductServiceApplication} from '../application';

import {ProductRepository} from '../repositories/product.repository';
import {BrandRepository} from '../repositories/brand.repository';
import {CategoryRepository} from '../repositories/category.repository';

import {seedProducts} from './product.seed';

async function seed() {
  const app = new ProductServiceApplication();

  try {
    await app.boot();
    await app.start();

    const productRepository = await app.getRepository(ProductRepository);
    const brandRepository = await app.getRepository(BrandRepository);
    const categoryRepository = await app.getRepository(CategoryRepository);

    await seedProducts(
      productRepository,
      brandRepository,
      categoryRepository,
    );

    console.log('Product seeding completed.');
  } catch (error) {
    console.error('Product seeding failed:', error);
    process.exitCode = 1;
  } finally {
    await app.stop();
  }
}

seed();
