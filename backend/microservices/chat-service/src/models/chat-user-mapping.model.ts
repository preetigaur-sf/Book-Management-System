import {Entity, model, property} from '@loopback/repository';

@model({
  settings: {
    postgresql: {
      table: 'chat_user_mapping',
    },
  },
})
export class ChatUserMapping extends Entity {
  @property({
    type: 'number',
    id: true,
    required: true,
    name: 'smart_cart_user_id',
  })
  smartCartUserId: number;

  @property({
    type: 'string',
    required: true,
    name: 'chat_user_id',
  })
  chatUserId: string;

  @property({
    type: 'date',
    required: true,
    name: 'created_at',
  })
  createdAt: Date;

  constructor(data?: Partial<ChatUserMapping>) {
    super(data);
  }
}