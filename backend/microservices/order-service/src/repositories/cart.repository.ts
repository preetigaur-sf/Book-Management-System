import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';

import {Cart} from '../models/cart.model';
import {OrderDataSource} from '../datasources/order.datasource';

export class CartRepository extends DefaultCrudRepository<
  Cart,
  typeof Cart.prototype.id
> {
  constructor(
    @inject('datasources.Order')
    dataSource: OrderDataSource,
  ) {
    super(Cart, dataSource);
  }
}