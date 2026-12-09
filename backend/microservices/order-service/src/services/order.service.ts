import {BindingScope, inject, injectable} from '@loopback/core';
import {HttpErrors} from '@loopback/rest';

import {CartRepository} from '../repositories/cart.repository';
import {OrderRepository} from '../repositories/order.repository';
import {OrderItemRepository} from '../repositories/order-item.repository';

import {ProductServiceProxy} from './product-service-proxy';
import {NotificationServiceProxy} from './notification-service-proxy';

import {PlaceOrderRequest} from '../models/place-order-request.model';
import {OrderFactory} from '../factories/order.factory';

@injectable({scope: BindingScope.TRANSIENT})
export class OrderService {
  [x: string]: any;
  constructor(
    @inject('repositories.OrderRepository')
    public orderRepository: OrderRepository,

    @inject('repositories.OrderItemRepository')
    public orderItemRepository: OrderItemRepository,

    @inject('repositories.CartRepository')
    public cartRepository: CartRepository,

    @inject('services.ProductServiceProxy')
    public productServiceProxy: ProductServiceProxy,

    @inject('services.NotificationServiceProxy')
    public notificationServiceProxy: NotificationServiceProxy,
  ) {}

  private async sendNotification(
    userId: number,
    title: string,
    message: string,
    type: string,
  ): Promise<void> {
    try {
      const serviceSecret = process.env.NOTIFICATION_SERVICE_SECRET;

      if (!serviceSecret) {
        throw new Error('NOTIFICATION_SERVICE_SECRET is not configured.');
      }

      await this.notificationServiceProxy.createNotification(
        {
          user_id: userId,
          title,
          message,
          type,
        },
        serviceSecret,
      );
    } catch (error) {
      console.error(`Failed to send notification to user ${userId}:`, error);
    }
  }

  async placeOrder(
    userId: number,
    orderData: PlaceOrderRequest,
    authorization: string,
  ): Promise<object> {
    const cartItems = await this.cartRepository.find({
      where: {
        user_id: userId,
      },
    });

    if (cartItems.length === 0) {
      throw new HttpErrors.BadRequest('Cart is empty.');
    }

    const productServiceSecret = process.env.PRODUCT_SERVICE_SECRET;

    if (!productServiceSecret) {
      throw new HttpErrors.InternalServerError(
        'PRODUCT_SERVICE_SECRET is not configured.',
      );
    }

    let totalAmount = 0;

    const products = [];

    for (const cartItem of cartItems) {
      const product = await this.productServiceProxy.getProductById(
        cartItem.product_id,
        authorization,
      );

      if (product.stock_quantity < cartItem.quantity) {
        throw new HttpErrors.BadRequest(
          'Requested quantity is not available in stock.',
        );
      }

      totalAmount += cartItem.quantity * product.price;

      products.push({
        cartItem,
        product,
      });
    }

    const newOrder = OrderFactory.createOrder(
      userId,
      totalAmount,
      orderData.shipping_address,
    );

    const order = await this.orderRepository.create(newOrder);

    for (const item of products) {
      await this.orderItemRepository.create({
        order_id: order.id!,
        product_id: item.cartItem.product_id,
        quantity: item.cartItem.quantity,
        price: item.product.price,
      });
    }

    for (const item of products) {
      await this.productServiceProxy.updateStockInternally(
        {
          product_id: item.cartItem.product_id,
          stock_quantity: item.product.stock_quantity - item.cartItem.quantity,
        },
        productServiceSecret,
      );
    }

    for (const item of cartItems) {
      await this.cartRepository.deleteById(item.id);
    }

    const productIds = products
      .map(item => item.cartItem.product_id)
      .join(', ');

    Promise.all([
      this.sendNotification(
        1,
        'New Order Received',
        `A new order (#${order.id}) has been placed. Product IDs: ${productIds}.`,
        'ORDER',
      ),
      this.sendNotification(
        userId,
        'New Order Received',
        `A new order (#${order.id}) has been placed.`,
        'ORDER',
      ),
    ]).catch(error => {
      this.logger.error('failed to send order notifications', error);
    });

    return {
      message: 'Order placed successfully.',
      orderId: order.id,
      totalAmount,
    };
  }

  async getMyOrders(userId: number) {
    return this.orderRepository.find({
      where: {
        user_id: userId,
      },
      include: [
        {
          relation: 'orderItems',
        },
      ],
    });
  }

  async getOrderById(userId: number, orderId: number) {
    const order = await this.orderRepository.findOne({
      where: {
        id: orderId,
        user_id: userId,
      },
      include: [
        {
          relation: 'orderItems',
        },
      ],
    });

    if (!order) {
      throw new HttpErrors.NotFound('Order not found.');
    }

    if (order.user_id !== userId) {
      throw new HttpErrors.Forbidden(
        'You are not authorized to access this order.',
      );
    }

    return order;
  }

  async cancelOrder(userId: number, orderId: number): Promise<object> {
    const order = await this.orderRepository.findOne({
      where: {
        id: orderId,
        user_id: userId,
      },
    });

    if (!order) {
      throw new HttpErrors.NotFound('Order not found.');
    }

    if (order.user_id !== userId) {
      throw new HttpErrors.Forbidden(
        'You are not authorized to cancel this order.',
      );
    }

    if (order.order_status !== 'PLACED') {
      throw new HttpErrors.BadRequest('Order cannot be cancelled.');
    }

    await this.orderRepository.updateById(orderId, {
      order_status: 'CANCELLED',
    });

    return {
      message: 'Order Cancelled Successfully',
    };
  }

  async updateOrderStatus(
    orderId: number,
    orderStatus: string,
  ): Promise<object> {
    const order = await this.orderRepository.findOne({
      where: {
        id: orderId,
      },
    });

    if (!order) {
      throw new HttpErrors.NotFound('Order not found.');
    }

    await this.orderRepository.updateById(orderId, {
      order_status: orderStatus,
    });

    const statusMessages: {[key: string]: string} = {
      PENDING: 'Your order is pending.',
      PLACED: 'Your order has been placed successfully.',
      SHIPPED: 'Your order has been shipped.',
      DELIVERED: 'Your order has been delivered successfully.',
      CANCELLED: 'Your order has been cancelled.',
    };

    const statusMessage = statusMessages[orderStatus];

    if (statusMessage) {
       this.sendNotification(
        order.user_id,
        'Order Status Updated',
        `Order #${orderId}: ${statusMessage}`,
        'ORDER',
      );
    }

    return {
      message: 'Order status updated successfully',
    };
  }

  async getAllOrders() {
    return this.orderRepository.find({
      include: [
        {
          relation: 'orderItems',
        },
      ],
    });
  }

  async getOrderByIdForAdmin(orderId: number) {
    return this.orderRepository.findById(orderId, {
      include: [
        {
          relation: 'orderItems',
        },
      ],
    });
  }

  async deleteOrder(orderId: number): Promise<object> {
    const order = await this.orderRepository.findOne({
      where: {
        id: orderId,
      },
    });

    if (!order) {
      throw new HttpErrors.NotFound('Order not found.');
    }

    await this.orderItemRepository.deleteAll({
      order_id: orderId,
    });

    await this.orderRepository.deleteById(orderId);

    return {
      message: 'Order deleted successfully',
    };
  }
}
