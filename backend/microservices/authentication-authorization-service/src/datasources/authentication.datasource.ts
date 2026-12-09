import {inject, lifeCycleObserver, LifeCycleObserver} from '@loopback/core';
import {juggler} from '@loopback/repository';
import dotenv from 'dotenv';

dotenv.config();

const config = {
  name: 'Authentication',
  connector: 'postgresql',
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE || 'authentication_authorization_db',
  schema: 'public',
};

@lifeCycleObserver('datasource')
export class AuthenticationDataSource
  extends juggler.DataSource
  implements LifeCycleObserver
{
  static dataSourceName = 'Authentication';

  constructor(
    @inject('datasources.config.Authentication', {optional: true})
    dsConfig: object = config,
  ) {
    super(dsConfig);
  }
}
