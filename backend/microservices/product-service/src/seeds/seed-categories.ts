import {ProductServiceApplication} from '../application';
import {CategoryRepository} from '../repositories/category.repository';
import {seedCategories} from './category.seed';

async function seed() {
  const app = new ProductServiceApplication();

  try {
    await app.boot();
    await app.start();

    const categoryRepository = await app.getRepository(CategoryRepository);

    await seedCategories(categoryRepository);

    console.log('Category seeding completed.');
  } catch (error) {
    console.error('Category seeding failed:', error);
    process.exitCode = 1;
  } finally {
    await app.stop();
  }
}

seed();
