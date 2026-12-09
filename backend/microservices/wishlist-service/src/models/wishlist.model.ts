import {Entity, model, property} from '@loopback/repository';

@model({
  name: 'wishlist',
})
export class Wishlist extends Entity {
  @property({
    type: 'number',
    id: true,
    generated: true,
  })
  id?: number;

  @property({
    type: 'number',
    required: true,
  })
  user_id: number;

  @property({
    type: 'number',
    required: true,
  })
  product_id: number;

  @property({
    type: 'date',
    defaultFn: 'now',
  })
  created_at?: Date;

  constructor(data?: Partial<Wishlist>) {
    super(data);
  }
}