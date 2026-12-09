import {inject} from '@loopback/core';
import {
  del,
  get,
  param,
  patch,
  post,
  requestBody,
  RestBindings,
  Request,
  HttpErrors,
} from '@loopback/rest';
import {authorize} from 'loopback4-authorization';

import {NotificationService} from '../services/notification.service';
import {AuthServiceProxy} from '../services/auth-service-proxy';

export class NotificationController {
  constructor(
    @inject('services.NotificationService')
    private notificationService: NotificationService,

    @inject('services.AuthServiceProxy')
    private authServiceProxy: AuthServiceProxy,

    @inject(RestBindings.Http.REQUEST)
    private request: Request,
  ) {}

  private getAuthorization(request: Request): string {
    const authorization = request.headers.authorization;

    if (!authorization) {
      throw new HttpErrors.Unauthorized(
        'Authorization token is required',
      );
    }

    return authorization;
  }

  private async getUserId(): Promise<number> {
    const authorization = this.getAuthorization(this.request);

    const userPermissions =
      await this.authServiceProxy.getUserPermission(authorization);

    return userPermissions.userId;
  }

  // used by Internal service -> (order-service)
  @post('/notifications/internal')
  async createInternalNotification(
    @requestBody({
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['user_id', 'title', 'message', 'type'],
            properties: {
              user_id: {type: 'number'},
              title: {type: 'string'},
              message: {type: 'string'},
              type: {type: 'string'},
            },
          },
        },
      },
    })
    body: {
      user_id: number;
      title: string;
      message: string;
      type: string;
    },
  ): Promise<object> {
    const serviceSecret = process.env.NOTIFICATION_SERVICE_SECRET;
    const suppliedSecret = this.request.headers['x-service-secret']; //incoming request ke header se aaya secret

    //Notification-service ki apni configuration check karta hai.
    if (!serviceSecret) {
      throw new HttpErrors.InternalServerError(
        'Notification service secret is not configured',
      );
    }

    //Order-service se aaye secret ko verify karta hai.
    if (
      typeof suppliedSecret !== 'string' ||
      suppliedSecret !== serviceSecret
    ) {
      throw new HttpErrors.Unauthorized(
        'Invalid service secret',
      );
    }

    if (
      !Number.isInteger(body.user_id) ||
      body.user_id <= 0
    ) {
      throw new HttpErrors.BadRequest(
        'Valid user_id is required',
      );
    }

    return this.notificationService.createNotification(
      body.user_id,
      body.title,
      body.message,
      body.type,
    );
  }

  //Ye endpoint logged-in user ke liye notification create karta hai.
  @authorize({permissions: ['notification:CreateNotification']})
  @post('/notifications')
  async createNotification(
    @requestBody({
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['title', 'message', 'type'],
            properties: {
              title: {type: 'string'},
              message: {type: 'string'},
              type: {type: 'string'},
            },
          },
        },
      },
    })
    body: {
      title: string;
      message: string;
      type: string;
    },
  ) {
    const userId = await this.getUserId();

    return this.notificationService.createNotification(
      userId,
      body.title,
      body.message,
      body.type,
    );
  }

  @authorize({permissions: ['notification:ReadNotifications']})
  @get('/notifications')
  async getUserNotifications() {
    const userId = await this.getUserId();

    return this.notificationService.getUserNotification(userId);
  }

  @authorize({permissions: ['notification:ReadNotificationById']})
  @get('/notifications/{id}')
  async getNotificationById(
    @param.path.number('id') notificationId: number,
  ) {
    const userId = await this.getUserId();

    return this.notificationService.getNotificationById(
      userId,
      notificationId,
    );
  }

  @authorize({permissions: ['notification:UpdateNotification']})
  @patch('/notifications/{id}/read')
  async markAsRead(
    @param.path.number('id') notificationId: number,
  ) {
    const userId = await this.getUserId();

    return this.notificationService.markAsRead(
      userId,
      notificationId,
    );
  }

  @authorize({permissions: ['notification:UpdateNotification']})
  @patch('/notifications/{id}')
  async updateNotification(
    @param.path.number('id') notificationId: number,
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              title: {type: 'string'},
              message: {type: 'string'},
              type: {type: 'string'},
              is_read: {type: 'boolean'},
            },
          },
        },
      },
    })
    body: {
      title?: string;
      message?: string;
      type?: string;
      is_read?: boolean;
    },
  ) {
    const userId = await this.getUserId();

    return this.notificationService.updateNotification(
      userId,
      notificationId,
      body,
    );
  }

  @authorize({permissions: ['notification:DeleteNotification']})
  @del('/notifications/{id}')
  async deleteNotification(
    @param.path.number('id') notificationId: number,
  ) {
    const userId = await this.getUserId();

    await this.notificationService.deleteNotification(
      userId,
      notificationId,
    );

    return {message: 'Notification deleted successfully'};
  }

  @authorize({permissions: ['notification:CountNotifications']})
  @get('/notifications/count')
  async countNotifications() {
    const userId = await this.getUserId();

    return this.notificationService.countUserNotifications(userId);
  }

  @authorize({permissions: ['notification:CountNotifications']})
  @get('/notifications/unread-count')
  async countUnreadNotifications() {
    const userId = await this.getUserId();

    return this.notificationService.countUnreadNotifications(userId);
  }
}