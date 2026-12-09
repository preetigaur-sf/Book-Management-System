
import {inject, Getter} from '@loopback/core';
import {
  BelongsToAccessor,
  DefaultCrudRepository,
  repository,
} from '@loopback/repository';

import {ProductDataSource} from '../datasources/product.datasource';
import { ProductReview, ProductReviewRelations } from '../models/product-review.model';
import { Product } from '../models/product.model';
import {ProductRepository} from './product.repository';

export class ProductReviewRepository extends DefaultCrudRepository<
  ProductReview,
  typeof ProductReview.prototype.id,
  ProductReviewRelations
> {
  public readonly product: BelongsToAccessor<
    Product,
    typeof ProductReview.prototype.id
  >;

  constructor(
    @inject('datasources.Product')
    dataSource: ProductDataSource,
    @repository.getter('ProductRepository')
    protected productRepositoryGetter: Getter<ProductRepository>,
  ) {
    super(ProductReview, dataSource);

    this.product = this.createBelongsToAccessorFor(
      'product',
      productRepositoryGetter,
    );

    this.registerInclusionResolver(
      'product',
      this.product.inclusionResolver,
    );
  }
}
