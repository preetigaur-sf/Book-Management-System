import {
  inject,
  lifeCycleObserver,
  LifeCycleObserver,
} from '@loopback/core';
import {juggler} from '@loopback/repository';
import dotenv from 'dotenv';
import { url } from 'inspector';

dotenv.config();

const productServiceUrl =
  process.env.PRODUCT_SERVICE_URL || 'http://127.0.0.1:3000';

const config = {
  name: 'ProductService',
  connector: 'rest',
  baseURL: productServiceUrl,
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
        url: `${productServiceUrl}/products/{id}`,
        headers: {
          Authorization: '{authorization}',
          accept: 'application/json',
        },
      },
      functions: {
        getProductById: ['id', 'authorization'],
      },
    },
  ],
};

@lifeCycleObserver('datasource')
export class ProductServiceDataSource
  extends juggler.DataSource
  implements LifeCycleObserver
{
  static dataSourceName = 'ProductService';

  constructor(
    @inject('datasources.config.ProductService', {optional: true})
    dsConfig: object = config,
  ) {
    super(dsConfig);
  }
}