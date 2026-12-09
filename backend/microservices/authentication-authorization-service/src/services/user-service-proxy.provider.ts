
import {inject, Provider} from '@loopback/core';
import {getService} from '@loopback/service-proxy';

import {UserServiceDataSource} from '../datasources/user-service.datasource';
import {UserServiceProxy} from './user-service-proxy';

export class UserServiceProxyProvider
  implements Provider<UserServiceProxy>
{
  constructor(
    @inject('datasources.UserService')
    protected dataSource: UserServiceDataSource,
  ) {}

  async value():Promise<UserServiceProxy>{
    return getService<UserServiceProxy>(this.dataSource);
  }
}
