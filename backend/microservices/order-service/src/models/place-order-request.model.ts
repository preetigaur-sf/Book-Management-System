import {Model, model, property} from '@loopback/repository';

@model()
export class PlaceOrderRequest extends Model {
  @property({
    type: 'string',
    required: true,
  })
  shipping_address: string;

  constructor(data?: Partial<PlaceOrderRequest>) {
    super(data);
  }
}