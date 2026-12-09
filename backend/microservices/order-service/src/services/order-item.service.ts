import {BindingScope, inject, injectable} from '@loopback/core';
import {OrderItemRepository} from '../repositories/order-item.repository';
import {OrderItem} from '../models/order-item.model';

@injectable({scope: BindingScope.TRANSIENT})
export class OrderItemService {
  constructor(
    @inject('repositories.OrderItemRepository')
    public orderItemRepository: OrderItemRepository,
  ) {}

  async getOrderItems(orderId: number) {
    return this.orderItemRepository.find({
      where: {
        order_id: orderId,
      },
    });
  }

  async getOrderItemById(orderItemId: number) {
    const orderItem = await this.orderItemRepository.findById(
      orderItemId,
    );

    return orderItem;
  }

  async updateOrderItem(
    orderItemId: number,
    orderItemData: Partial<OrderItem>,
  ): Promise<void> {
    await this.orderItemRepository.updateById(
      orderItemId,
      orderItemData,
    );
  }

  async deleteOrderItem(orderItemId: number): Promise<void> {
    await this.orderItemRepository.deleteById(orderItemId);
  }
}
