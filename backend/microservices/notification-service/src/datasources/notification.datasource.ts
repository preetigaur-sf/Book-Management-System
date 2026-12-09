
import {
  inject,
  lifeCycleObserver,
  LifeCycleObserver,
} from '@loopback/core';
import {juggler} from '@loopback/repository';
import dotenv from 'dotenv';

dotenv.config();

const config = {
  name: 'Notification',
  connector: 'postgresql',
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE || 'notification_db',
  schema: process.env.DB_SCHEMA || 'public',
};

@lifeCycleObserver('datasource')
export class NotificationDataSource
  extends juggler.DataSource
  implements LifeCycleObserver
{
  static dataSourceName = 'Notification';

  constructor(
    @inject('datasources.config.Notification', {optional: true})
    dsConfig: object = config,
  ) {
    super(dsConfig);
  }
}
