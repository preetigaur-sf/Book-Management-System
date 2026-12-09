import {Model, model, property} from '@loopback/repository';

@model()
export class UpdateCartRequest extends Model {
  @property({
    type: 'number',
    required: true,
    jsonSchema: {minimum: 1},
  })
  quantity: number;

  constructor(data?: Partial<UpdateCartRequest>) {
    super(data);
  }
}