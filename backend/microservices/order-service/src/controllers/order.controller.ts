import {inject} from '@loopback/core';
import {
  post,
  get,
  patch,
  del,
  param,
  requestBody,
  getModelSchemaRef,
  response,
  HttpErrors,
  Request,
  RestBindings,
} from '@loopback/rest';
import {authorize} from 'loopback4-authorization';

import {Order} from '../models/order.model';
import {PlaceOrderRequest} from '../models/place-order-request.model';
import {OrderService} from '../services/order.service';
import {AuthServiceProxy} from '../services/auth-service-proxy';

export class OrderController {
  constructor(
    @inject('services.OrderService')
    public orderService: OrderService,

    @inject('services.AuthServiceProxy')
    private authServiceProxy: AuthServiceProxy,
  ) {}

  private getAuthorization(request: Request): string {
    const authorization = request.headers.authorization;

    if (!authorization) {
      throw new HttpErrors.Unauthorized('Authorization token is required');
    }

    return authorization;
  }

  private async getCurrentUserId(authorization: string): Promise<number> {
    const userPermissions =
      await this.authServiceProxy.getUserPermissions(authorization);

    const userId = Number(userPermissions.userId);

    if (!Number.isInteger(userId) || userId <= 0) {
      throw new HttpErrors.Unauthorized('Invalid user identity');
    }

    return userId;
  }

  @authorize({permissions: ['order:CreateOrder']})
  @post('/orders/place-order')
  @response(200, {
    description: 'Place order successfully',
  })
  async placeOrder(
    @inject(RestBindings.Http.REQUEST)
    request: Request,

    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(PlaceOrderRequest),
        },
      },
    })
    orderData: PlaceOrderRequest,
  ): Promise<object> {
    const authorization = this.getAuthorization(request);
    const userId = await this.getCurrentUserId(authorization);
    return this.orderService.placeOrder(userId, orderData, authorization);
  }

  @authorize({permissions: ['order:ReadOrders']})
  @get('/orders/my-orders')
  @response(200, {
    description: 'Get logged-in user orders',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Order, {
            includeRelations: true,
          }),
        },
      },
    },
  })
  async getMyOrders(
    @inject(RestBindings.Http.REQUEST)
    request: Request,
  ) {
    const authorization = this.getAuthorization(request);
    const userId = await this.getCurrentUserId(authorization);

    return this.orderService.getMyOrders(userId);
  }

  @authorize({permissions: ['order:ReadOrderById']})
  @get('/orders/{orderId}')
  @response(200, {
    description: 'Get order by ID',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Order, {
          includeRelations: true,
        }),
      },
    },
  })
  async getOrderById(
    @inject(RestBindings.Http.REQUEST)
    request: Request,

    @param.path.number('orderId')
    orderId: number,
  ) {
    const authorization = this.getAuthorization(request);
    const userId = await this.getCurrentUserId(authorization);

    return this.orderService.getOrderById(userId, orderId);
  }

  @authorize({permissions: ['order:UpdateOrder']})
  @patch('/orders/cancel/{orderId}')
  @response(200, {
    description: 'Cancel order',
  })
  async cancelOrder(
    @inject(RestBindings.Http.REQUEST)
    request: Request,

    @param.path.number('orderId')
    orderId: number,
  ): Promise<object> {
    const authorization = this.getAuthorization(request);
    const userId = await this.getCurrentUserId(authorization);

    return this.orderService.cancelOrder(userId, orderId);
  }

  @authorize({permissions: ['order:UpdateOrder']})
  @patch('/orders/{id}/status')
  @response(200, {
    description: 'Update order status',
  })
  async updateOrderStatus(
    @param.path.number('id')
    id: number,

    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['order_status'],
            properties: {
              order_status: {
                type: 'string',
                enum: ['PLACED', 'SHIPPED', 'DELIVERED', 'CANCELLED'],
              },
            },
          },
        },
      },
    })
    body: {order_status: string},
  ): Promise<object> {
    return this.orderService.updateOrderStatus(id, body.order_status);
  }

  @authorize({permissions: ['order:ReadOrders']})
  @get('/orders')
  @response(200, {
    description: 'Get all orders',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Order, {
            includeRelations: true,
          }),
        },
      },
    },
  })
  async getAllOrders() {
    return this.orderService.getAllOrders();
  }

  @authorize({permissions: ['order:ReadOrderById']})
  @get('/orders/admin/{id}')
  @response(200, {
    description: 'Get order by ID for admin',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Order, {
          includeRelations: true,
        }),
      },
    },
  })
  async getOrderByIdForAdmin(
    @param.path.number('id')
    id: number,
  ) {
    return this.orderService.getOrderByIdForAdmin(id);
  }

  @authorize({permissions: ['order:DeleteOrder']})
  @del('/orders/{id}')
  @response(200, {
    description: 'Delete order',
  })
  async deleteOrder(
    @param.path.number('id')
    id: number,
  ): Promise<object> {
    return this.orderService.deleteOrder(id);
  }
}
