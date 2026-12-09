import {Model, model, property} from '@loopback/repository';

@model()
export class AddToCartRequest extends Model {
  @property({
    type: 'number',
    required: true,
    jsonSchema: {minimum: 1},
  })
  product_id: number;

  @property({
    type: 'number',
    required: true,
    jsonSchema: {minimum: 1},
  })
  quantity: number;

  constructor(data?: Partial<AddToCartRequest>) {
    super(data);
  }
}