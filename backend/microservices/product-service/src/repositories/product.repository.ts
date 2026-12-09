
import {inject, Getter} from '@loopback/core';
import {
  BelongsToAccessor,
  DefaultCrudRepository,
  HasManyRepositoryFactory,
  repository,
} from '@loopback/repository';

import {ProductDataSource} from '../datasources/product.datasource';
import { Category } from '../models/category.model';
import { Brand } from '../models/brand.model';
import { Product, ProductRelations } from '../models/product.model';
import {BrandRepository} from './brand.repository';
import { CategoryRepository } from './category.repository'; 
import { ProductReviewRepository } from './product-review.repository';
import { ProductReview } from '../models/product-review.model';

export class ProductRepository extends DefaultCrudRepository<
  Product,
  typeof Product.prototype.id,
  ProductRelations
> {
  public readonly brand: BelongsToAccessor<
    Brand,
    typeof Product.prototype.id
  >;

  public readonly category: BelongsToAccessor<
    Category,
    typeof Product.prototype.id
  >;

  public readonly productReviews: HasManyRepositoryFactory<
    ProductReview,
    typeof Product.prototype.id
  >;

  constructor(
    @inject('datasources.Product')
    dataSource: ProductDataSource,

    @repository.getter('BrandRepository')
    protected brandRepositoryGetter: Getter<BrandRepository>,

    @repository.getter('CategoryRepository')
    protected categoryRepositoryGetter: Getter<CategoryRepository>,

    @repository.getter('ProductReviewRepository')
    protected productReviewRepositoryGetter: Getter<ProductReviewRepository>,
  ) {
    super(Product, dataSource);

    this.brand = this.createBelongsToAccessorFor(
      'brand',
      brandRepositoryGetter,
    );
    this.registerInclusionResolver(
      'brand',
      this.brand.inclusionResolver,
    );

    this.category = this.createBelongsToAccessorFor(
      'category',
      categoryRepositoryGetter,
    );
    this.registerInclusionResolver(
      'category',
      this.category.inclusionResolver,
    );

    this.productReviews = this.createHasManyRepositoryFactoryFor(
      'productReviews',
      productReviewRepositoryGetter,
    );
    this.registerInclusionResolver(
      'productReviews',
      this.productReviews.inclusionResolver,
    );
  }
}
