import {inject, lifeCycleObserver, LifeCycleObserver} from '@loopback/core';
import {juggler} from '@loopback/repository';
import dotenv from 'dotenv';

dotenv.config();

const userServiceUrl = process.env.USER_SERVICE_URL || 'http://127.0.0.1:3004';

const config = {
  name: 'UserService',
  connector: 'rest',
  baseURL: userServiceUrl,
  crud: false,
  options: {
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
    },
  },
  operations: [
    {
      template: {
        method: 'GET',
        url: `${userServiceUrl}/users/{id}`,
        headers: {
          Authorization: '{authorization}',
          accept: 'application/json',
        },
      },
      functions: {
        getUserById: ['id', 'authorization'],
      },
    },
    {
      template: {
        method: 'GET',
        url: `${userServiceUrl}/users`,
        headers: {
          Authorization: '{authorization}',
          accept: 'application/json',
        },
      },
      functions: {
        getUsers: ['authorization'],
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
