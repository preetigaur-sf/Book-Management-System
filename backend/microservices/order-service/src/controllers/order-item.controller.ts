
import {inject} from '@loopback/core';
import {
  get,
  patch,
  del,
  param,
  requestBody,
  getModelSchemaRef,
  response,
} from '@loopback/rest';
import {authorize} from 'loopback4-authorization';

import {OrderItem} from '../models/order-item.model';
import {OrderItemService} from '../services/order-item.service';

export class OrderItemController {
  constructor(
    @inject('services.OrderItemService')
    public orderItemService: OrderItemService,
  ) {}

  @authorize({permissions: ['orderItem:ReadOrderItems']})
  @get('/orders/{orderId}/items')
  @response(200, {
    description: 'Get all items for an order',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(OrderItem),
        },
      },
    },
  })
  async getOrderItems(
    @param.path.number('orderId')
    orderId: number,
  ): Promise<OrderItem[]> {
    return this.orderItemService.getOrderItems(orderId);
  }

  @authorize({permissions: ['orderItem:ReadOrderItemById']})
  @get('/order-items/{orderItemId}')
  @response(200, {
    description: 'Get order item by ID',
    content: {
      'application/json': {
        schema: getModelSchemaRef(OrderItem),
      },
    },
  })
  async getOrderItemById(
    @param.path.number('orderItemId')
    orderItemId: number,
  ): Promise<OrderItem> {
    return this.orderItemService.getOrderItemById(orderItemId);
  }

  @authorize({permissions: ['orderItem:UpdateOrderItem']})
  @patch('/order-items/{orderItemId}')
  @response(204, {
    description: 'Order item updated successfully',
  })
  async updateOrderItem(
    @param.path.number('orderItemId')
    orderItemId: number,

    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(OrderItem, {
            partial: true,
          }),
        },
      },
    })
    orderItemData: Partial<OrderItem>,
  ): Promise<void> {
    return this.orderItemService.updateOrderItem(
      orderItemId,
      orderItemData,
    );
  }

  @authorize({permissions: ['orderItem:DeleteOrderItem']})
  @del('/order-items/{orderItemId}')
  @response(204, {
    description: 'Order item deleted successfully',
  })
  async deleteOrderItem(
    @param.path.number('orderItemId')
    orderItemId: number,
  ): Promise<void> {
    return this.orderItemService.deleteOrderItem(orderItemId);
  }
}
