
import {inject, lifeCycleObserver, LifeCycleObserver} from '@loopback/core';
import {juggler} from '@loopback/repository';

@lifeCycleObserver('datasource')
export class ChatDbDataSource extends juggler.DataSource
  implements LifeCycleObserver {
  static dataSourceName = 'chatDb';

  static get defaultConfig() {
    return {
      name: 'chatDb',
      connector: 'postgresql',
      host: process.env.CHAT_DB_HOST ?? 'localhost',
      port: Number(process.env.CHAT_DB_PORT ?? 5432),
      user: process.env.CHAT_DB_USER ?? 'postgres',
      password: process.env.CHAT_DB_PASSWORD,
      database: process.env.CHAT_DB_DATABASE ?? 'smartcart_chat_db',
      schema: 'main',
    };
  }

  constructor(
    @inject('datasources.config.ChatDb', {optional: true})
    dsConfig?: object,
  ) {
    super(dsConfig ?? ChatDbDataSource.defaultConfig);
  }
}
