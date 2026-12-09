import { Order } from "../models/order.model";

export class OrderFactory {
  static createOrder(
    userId: number,
    totalAmount: number,
    shippingAddress: string,
  ): Partial<Order> {
    return {
      user_id: userId,
      total_amount: totalAmount,
      order_status: 'PLACED',
      order_date: new Date().toISOString(),
      shipping_address: shippingAddress,
    };
  }
}