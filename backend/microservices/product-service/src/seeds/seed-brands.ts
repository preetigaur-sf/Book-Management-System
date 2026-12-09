import {ProductServiceApplication} from '../application';
import {BrandRepository} from '../repositories/brand.repository';
import {seedBrands} from './brand.seed';

async function seed() {
  const app = new ProductServiceApplication();

  try {
    await app.boot();
    await app.start();

    const brandRepository = await app.getRepository(BrandRepository);

    await seedBrands(brandRepository);

    console.log('Brand seeding completed.');
  } catch (error) {
    console.error('Brand seeding failed:', error);
    process.exitCode = 1;
  } finally {
    await app.stop();
  }
}

seed();
