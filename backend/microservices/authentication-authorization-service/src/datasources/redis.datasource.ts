import {inject,lifeCycleObserver,LifeCycleObserver,} from '@loopback/core';
import {juggler} from '@loopback/repository';
import dotenv from 'dotenv';

dotenv.config();

const config = {
  name: 'Redis',
  connector: 'kv-redis',
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: Number(process.env.REDIS_PORT || 6379),
  password: process.env.REDIS_PASSWORD || undefined,
  db: Number(process.env.REDIS_DB || 0),
  packer: 'json',
};

@lifeCycleObserver('datasource')
export class RedisDataSource
  extends juggler.DataSource
  implements LifeCycleObserver
{
  static dataSourceName = 'Redis';

  constructor(
    @inject('datasources.config.Redis', {optional: true})
    dsConfig: object = config,
  ) {
    super(dsConfig);
  }
}