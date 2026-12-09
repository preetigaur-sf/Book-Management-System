
import {inject} from '@loopback/core';
import {Count, Filter, Where} from '@loopback/repository';

import {ProductRepository} from '../repositories/product.repository';
import {Product, ProductWithRelations} from '../models/product.model';
import { AuthServiceProxy, UserPermissions } from './auth-service-proxy';

export class ProductService {
  constructor(
    @inject('repositories.ProductRepository')
    private productRepository: ProductRepository,

    @inject('services.AuthServiceProxy')
    private authServiceProxy:AuthServiceProxy
  ) {}

  async createProduct(product: Omit<Product, 'id'>): Promise<Product> {
    return this.productRepository.create(product);
  }

  async findProduct(filter?: Filter<Product>): Promise<Product[]> {
    return this.productRepository.find(filter);
  }

  async findProductById(id: number): Promise<ProductWithRelations> {
    return this.productRepository.findById(id,{
      include:[
        {relation:'brand'},
        {relation:'category'},
      ]
    });
  }

  async updateProductById(
    id: number,
    product: Partial<Product>,
  ): Promise<void> {
    await this.productRepository.updateById(id, product);
  }

  async deleteProductById(id: number): Promise<void> {
    await this.productRepository.deleteById(id);
  }

  async countProduct(where?: Where<Product>): Promise<Count> {
    return this.productRepository.count(where);
  }

  async getUserPermission(authorization:string,):Promise<UserPermissions>{
    return this.authServiceProxy.getUserPermissions(authorization);
  }
}
