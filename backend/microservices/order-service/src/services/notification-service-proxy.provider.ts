import {Provider, inject} from '@loopback/core';
import {getService} from '@loopback/service-proxy';
import {NotificationServiceDataSource} from '../datasources/notification-service.datasource';
import {NotificationServiceProxy} from './notification-service-proxy';

export class NotificationServiceproxyProvider
  implements Provider<NotificationServiceProxy>
{
  constructor(
    @inject('datasources.NotificationService')
    private datasource: NotificationServiceDataSource,
  ) {}

  value(): Promise<NotificationServiceProxy> {
    return getService<NotificationServiceProxy>(this.datasource);
  }
}