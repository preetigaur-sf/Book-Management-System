import {inject, lifeCycleObserver, LifeCycleObserver} from '@loopback/core';
import {juggler} from '@loopback/repository';
import dotenv from 'dotenv';

dotenv.config();
const authServiceUrl = process.env.AUTH_SERVICE_URL || 'http://127.0.0.1:3003';

const config = {
  name: 'AuthService',
  connector: 'rest',
  baseURL: authServiceUrl,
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
        url: `${authServiceUrl}/auth/me/permissions`,
        headers: {
          Authorization: '{authorization}',
          accept: 'application/json',
        },
      },
      functions: {
        getUserPermissions: ['authorization'],
      },
    },
    {
      template: {
        method: 'POST',
        url: `${authServiceUrl}/auth/login`,
        headers: {
          accept: 'application/json',
          'content-type': 'application/json',
        },
        body: {
          email: '{email}',
          password: '{password}',
        },
      },
      functions: {
        login: ['email', 'password'],
      },
    },
  ],
};

@lifeCycleObserver('datasource')
export class AuthServiceDataSource
  extends juggler.DataSource
  implements LifeCycleObserver
{
  static dataSourceName = 'AuthService';

  constructor(
    @inject('datasources.config.AuthService', {optional: true})
    dsConfig: object = config,
  ) {
    super(dsConfig);
  }
}
