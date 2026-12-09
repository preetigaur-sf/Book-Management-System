import {inject} from '@loopback/core';
import {Count, CountSchema, Filter, Where} from '@loopback/repository';
import {
  getModelSchemaRef,
  param,
  post,
  get,
  patch,
  del,
  requestBody,
  response,
  HttpErrors,
} from '@loopback/rest';
import {Product} from '../models/product.model';
import {ProductService} from '../services/product.service';
import {authorize} from 'loopback4-authorization';

export class ProductController {
  constructor(
    @inject('services.ProductService')
    private productService: ProductService,
  ) {}

  @authorize({permissions: ['product:CreateProduct']})
  @post('/products')
  @response(200, {
    description: 'Product created successfully',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Product),
      },
    },
  })
  async createProduct(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Product, {
            title: 'NewProduct',
            exclude: ['id'],
          }),
        },
      },
    })
    product: Omit<Product, 'id'>,
  ): Promise<Product> {
    return this.productService.createProduct(product);
  }

  @authorize({permissions: ['product:ReadProduct']})
  @get('/products')
  @response(200, {
    description: 'List of products',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: getModelSchemaRef(Product),
        },
      },
    },
  })
  async findProduct(
    @param.filter(Product) filter?: Filter<Product>,
  ): Promise<Product[]> {
    return this.productService.findProduct(filter);
  }

  @authorize({permissions: ['product:CountProduct']})
  @get('/products/count')
  @response(200, {
    description: 'Product count',
    content: {
      'application/json': {
        schema: CountSchema,
      },
    },
  })
  async countProduct(
    @param.where(Product) where?: Where<Product>,
  ): Promise<Count> {
    return this.productService.countProduct(where);
  }

  @authorize({permissions: ['product:ReadProductById']})
  @get('/products/{id}')
  @response(200, {
    description: 'Product details',
    content: {
      'application/json': {
        schema: getModelSchemaRef(Product),
      },
    },
  })
  async findProductById(
    @param.path.number('id') id: number,
  ): Promise<Product> {
    return this.productService.findProductById(id);
  }

  @authorize({permissions: ['product:UpdateProduct']})
  @patch('/products/{id}')
  @response(204, {
    description: 'Product updated successfully',
  })
  async updateProductById(
    @param.path.number('id') id: number,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(Product, {
            partial: true,
            exclude: ['id'],
          }),
        },
      },
    })
    product: Partial<Product>,
  ): Promise<void> {
    await this.productService.updateProductById(id, product);
  }

  @authorize({permissions: ['product:DeleteProduct']})
  @del('/products/{id}')
  @response(204, {
    description: 'Product deleted successfully',
  })
  async deleteProductById(
    @param.path.number('id') id: number,
  ): Promise<void> {
    await this.productService.deleteProductById(id);
  }

 
  @post('/products/internal/stock')
  @response(204, {
    description: 'Product stock updated successfully',
  })
  async updateStockInternally(
    @param.header.string('x-service-secret') serviceSecret: string,
    @requestBody({
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['product_id', 'stock_quantity'],
            properties: {
              product_id: {type: 'number'},
              stock_quantity: {type: 'number'},
            },
          },
        },
      },
    })
    body: {
      product_id: number;
      stock_quantity: number;
    },
  ): Promise<void> {
    const expectedSecret = process.env.PRODUCT_SERVICE_SECRET;

    if (!expectedSecret || serviceSecret !== expectedSecret) {
      throw new HttpErrors.Unauthorized(
        'Invalid service credentials',
      );
    }

    if (
      !Number.isInteger(body.product_id) ||
      body.product_id <= 0 ||
      !Number.isInteger(body.stock_quantity) ||
      body.stock_quantity < 0
    ) {
      throw new HttpErrors.BadRequest(
        'Invalid product_id or stock_quantity',
      );
    }

    await this.productService.updateProductById(
      body.product_id,
      {
        stock_quantity: body.stock_quantity,
      },
    );
  }
}