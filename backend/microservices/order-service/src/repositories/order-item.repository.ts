import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';

import {OrderItem} from '../models/order-item.model';
import {OrderDataSource} from '../datasources/order.datasource';

export class OrderItemRepository extends DefaultCrudRepository<
  OrderItem,
  typeof OrderItem.prototype.id
> {
  constructor(
    @inject('datasources.Order')
    dataSource: OrderDataSource,
  ) {
    super(OrderItem, dataSource);
  }
}