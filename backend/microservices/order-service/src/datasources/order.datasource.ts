import {
  inject,
  lifeCycleObserver,
  LifeCycleObserver,
} from '@loopback/core';
import {juggler} from '@loopback/repository';
import dotenv from 'dotenv';

dotenv.config();

const config = {
  name: 'Order',
  connector: 'postgresql',
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE || 'order_db',
  schema: 'public',
};

@lifeCycleObserver('datasource')
export class OrderDataSource
  extends juggler.DataSource
  implements LifeCycleObserver
{
  static dataSourceName = 'Order';

  constructor(
    @inject('datasources.config.Order', {optional: true})
    dsConfig: object = config,
  ) {
    super(dsConfig);
  }
}
