
import {inject} from '@loopback/core';
import {DefaultCrudRepository} from '@loopback/repository';

import {
  Notification,
  NotificationRelations,
} from '../models/notification.model';
import {NotificationDataSource} from '../datasources/notification.datasource';

export class NotificationRepository extends DefaultCrudRepository<
  Notification,
  typeof Notification.prototype.id,
  NotificationRelations
> {
  constructor(
    @inject('datasources.Notification')
    dataSource: NotificationDataSource,
  ) {
    super(Notification, dataSource);
  }
}
