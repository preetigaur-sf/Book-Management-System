
import {inject, Getter} from '@loopback/core';
import {
  DefaultCrudRepository,
  HasManyRepositoryFactory,
  repository,
} from '@loopback/repository';

import {ProductDataSource} from '../datasources/product.datasource';
import { Product } from '../models/product.model';
import { Brand,BrandRelations } from '../models/brand.model';
import { ProductRepository } from './product.repository';

export class BrandRepository extends DefaultCrudRepository<
  Brand,
  typeof Brand.prototype.id,
  BrandRelations
> {
  public readonly products: HasManyRepositoryFactory<
    Product,
    typeof Brand.prototype.id
  >;

  constructor(
    @inject('datasources.Product')
    dataSource: ProductDataSource,
    @repository.getter('ProductRepository')
    protected productRepositoryGetter: Getter<ProductRepository>,
  ) {
    super(Brand, dataSource);

    this.products = this.createHasManyRepositoryFactoryFor(
      'products',
      productRepositoryGetter,
    );

    this.registerInclusionResolver(
      'products',
      this.products.inclusionResolver,
    );
  }
}
