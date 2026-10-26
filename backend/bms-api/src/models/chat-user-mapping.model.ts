
import {Entity, model, property} from '@loopback/repository';

@model({
  settings: {
    postgresql: {
      schema: 'main',
      table: 'chat_user_mapping',
    },
  },
})
export class ChatUserMapping extends Entity {
  @property({
    type: 'number',
    id: true,
    required: true,
    postgresql: {
      columnName: 'smart_cart_user_id',
    },
  })
  smartCartUserId: number;

  @property({
    type: 'string',
    required: true,
    postgresql: {
      columnName: 'chat_user_id',
      dataType: 'uuid',
    },
  })
  chatUserId: string;

  @property({
    type: 'date',
    postgresql: {
      columnName: 'created_at',
    },
  })
  createdAt?: string;

  constructor(data?: Partial<ChatUserMapping>) {
    super(data);
  }
}

export interface ChatUserMappingRelations {}

export type ChatUserMappingWithRelations =
  ChatUserMapping & ChatUserMappingRelations;
