import {inject} from '@loopback/core';
import {getService} from '@loopback/service-proxy';
import {UserServiceDataSource} from '../datasources/user-service.datasource';
import {UserServiceProxy} from './user-service-proxy';

export class UserServiceProxyProvider {
  constructor(
    @inject('datasources.UserService')
    private dataSource: UserServiceDataSource,
  ) {}

  value(): Promise<UserServiceProxy> {
    return getService<UserServiceProxy>(this.dataSource);
  }
}
