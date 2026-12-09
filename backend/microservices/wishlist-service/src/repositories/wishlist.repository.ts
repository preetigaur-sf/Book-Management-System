import {inject} from '@loopback/core';
import {
  DefaultCrudRepository,
  juggler,
} from '@loopback/repository';
import {Wishlist} from '../models/wishlist.model';

export class WishlistRepository extends DefaultCrudRepository<
  Wishlist,
  typeof Wishlist.prototype.id
> {
  constructor(
    @inject('datasources.Wishlist')
    dataSource: juggler.DataSource,
  ) {
    super(Wishlist, dataSource);
  }
}