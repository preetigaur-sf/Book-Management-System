
import {
  inject,
  lifeCycleObserver,
  LifeCycleObserver,
} from '@loopback/core';
import {juggler} from '@loopback/repository';
import dotenv from 'dotenv';

dotenv.config();

const config = {
  name: 'UserService',
  connector: 'rest',
  baseUrl: process.env.USER_SERVICE_URL || 'http://127.0.0.1:3004',
  operations: [
    {
      template: {
        method: 'GET',
        url: '/users/by-email/{email}',
        headers: {
          accept: 'application/json',
        },
      },
      functions: {
        findUserByEmail: ['email'],
      },
    },
  ],
};

@lifeCycleObserver('datasource')
export class UserServiceDataSource
  extends juggler.DataSource
  implements LifeCycleObserver
{
  static dataSourceName = 'UserService';

  constructor(
    @inject('datasources.config.UserService', {optional: true})
    dsConfig: object = config,
  ) {
    super(dsConfig);
  }
}
