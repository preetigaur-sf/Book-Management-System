import {inject, Provider} from '@loopback/core';
import {UserServiceProxy} from './user-service-proxy';
import {UserServiceDataSource} from '../datasources/user-service.datasource';
import {getService} from '@loopback/service-proxy';

export class UserServiceProxyprovider implements Provider<UserServiceProxy> {
  constructor(
    @inject('datasources.UserService')
    private datasource: UserServiceDataSource,
  ) {}
  value(): Promise<UserServiceProxy> {
    return getService<UserServiceProxy>(this.datasource);
  }
}
