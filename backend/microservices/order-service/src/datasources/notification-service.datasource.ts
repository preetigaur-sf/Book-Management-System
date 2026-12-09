
import {
  inject,
  lifeCycleObserver,
  LifeCycleObserver,
} from '@loopback/core';
import {juggler} from '@loopback/repository';
import dotenv from 'dotenv';

dotenv.config();

const notificationServiceUrl =
  process.env.NOTIFICATION_SERVICE_URL || 'http://127.0.0.1:3002';

const config = {
  name: 'NotificationService',
  connector: 'rest',
  baseURL: notificationServiceUrl,
  crud: false,
  options: {
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
    },
  },
  operations: [
    {
      template: {
        method: 'POST',
        url: `${notificationServiceUrl}/notifications/internal`,
        headers: {
          'x-service-secret': '{serviceSecret}', //Yahan {serviceSecret} ek template placeholder hai.
          accept: 'application/json',
          'content-type': 'application/json',
        },
        body: '{notification}',
      },
      functions: {
        createNotification: ['notification', 'serviceSecret'],
      },
    },
  ],
};

@lifeCycleObserver('datasource')
export class NotificationServiceDataSource
  extends juggler.DataSource
  implements LifeCycleObserver
{
  static dataSourceName = 'NotificationService';

  constructor(
    @inject('datasources.config.NotificationService', {optional: true})
    dsConfig: object = config,
  ) {
    super(dsConfig);
  }
}
