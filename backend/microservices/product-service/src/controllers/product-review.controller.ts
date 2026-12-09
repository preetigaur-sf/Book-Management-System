
import {HttpErrors, Request, RestBindings} from '@loopback/rest';
import {inject} from '@loopback/core';

import {
  Count,
  CountSchema,
  Filter,
  Where,
} from '@loopback/repository';
import {authorize} from 'loopback4-authorization';
import {
  getModelSchemaRef,
  param,
  post,
  get,
  patch,
  del,
  requestBody,
  response,
} from '@loopback/rest';

import {
  ProductReviewService,
  ProductReviewWithDetails,
} from '../services/product-review.service';
import {ProductReview} from '../models/product-review.model';

export class ProductReviewController {
  constructor(
    @inject('services.ProductReviewService')
    private productReviewService: ProductReviewService,

    @inject(RestBindings.Http.REQUEST)
    private request: Request,
  ) {}

  @authorize({permissions: ['productReview:CreateProductReview']})
  @post('/product-reviews')
  @response(200, {
    description: 'Product review created successfully',
    content: {
      'application/json': {
        schema: getModelSchemaRef(ProductReview),
      },
    },
  })
  async createProductReview(
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(ProductReview, {
            title: 'NewProductReview',
            exclude: ['id'],
          }),
        },
      },
    })
    productReview: Omit<ProductReview, 'id'>,
  ): Promise<ProductReview> {
    const authorization = this.request.headers.authorization;

    if (!authorization) {
      throw new HttpErrors.Unauthorized(
        'Authorization header is required',
      );
    }

    return this.productReviewService.createProductReview(
      productReview,
      authorization,
    );
  }

  @authorize({permissions: ['productReview:ReadProductReviews']})
  @get('/product-reviews')
  @response(200, {
    description: 'List of product reviews with product and user names',
    content: {
      'application/json': {
        schema: {
          type: 'array',
          items: {
            allOf: [
              getModelSchemaRef(ProductReview),
              {
                type: 'object',
                properties: {
                  productName: {
                    type: 'string',
                  },
                  userName: {
                    type: 'string',
                  },
                },
              },
            ],
          },
        },
      },
    },
  })
  async findProductReviews(
    @param.filter(ProductReview) filter?: Filter<ProductReview>,
  ): Promise<ProductReviewWithDetails[]> {
    const authorization = this.request.headers.authorization;

    if (!authorization) {
      throw new HttpErrors.Unauthorized(
        'Authorization header is required',
      );
    }

    return this.productReviewService.findProductReviews(
      filter,
      authorization,
    );
  }

  @authorize({permissions: ['productReview:CountProductReviews']})
  @get('/product-reviews/count')
  @response(200, {
    description: 'Product review count',
    content: {
      'application/json': {
        schema: CountSchema,
      },
    },
  })
  async countProductReviews(
    @param.where(ProductReview) where?: Where<ProductReview>,
  ): Promise<Count> {
    return this.productReviewService.countProductReviews(where);
  }

  @authorize({permissions: ['productReview:ReadProductReviewById']})
  @get('/product-reviews/{id}')
  @response(200, {
    description: 'Product review details',
    content: {
      'application/json': {
        schema: getModelSchemaRef(ProductReview),
      },
    },
  })
  async findProductReviewById(
    @param.path.number('id') id: number,
  ): Promise<ProductReview> {
    return this.productReviewService.findProductReviewById(id);
  }

  @authorize({permissions: ['productReview:UpdateProductReview']})
  @patch('/product-reviews/{id}')
  @response(204, {
    description: 'Product review updated successfully',
  })
  async updateProductReviewById(
    @param.path.number('id') id: number,
    @requestBody({
      content: {
        'application/json': {
          schema: getModelSchemaRef(ProductReview, {
            partial: true,
            exclude: ['id'],
          }),
        },
      },
    })
    productReview: Partial<ProductReview>,
  ): Promise<void> {
    await this.productReviewService.updateProductReviewById(
      id,
      productReview,
    );
  }

  @authorize({permissions: ['productReview:DeleteProductReview']})
  @del('/product-reviews/{id}')
  @response(204, {
    description: 'Product review deleted successfully',
  })
  async deleteProductReviewById(
    @param.path.number('id') id: number,
  ): Promise<void> {
    await this.productReviewService.deleteProductReviewById(id);
  }
}
