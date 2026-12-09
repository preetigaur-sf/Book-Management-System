
import {UserModifiableEntity} from '@sourceloop/core';
import {model, property} from '@loopback/repository';

@model({
  settings: {
    postgresql: {
      table: 'messages',
    },
  },
})
export class Message extends UserModifiableEntity {
  @property({
    type: 'string',
    id: true,
    generated: true,
  })
  id?: string;

  @property({
    type: 'string',
    required: true,
  })
  body: string;

  @property({
    type: 'string',
    required: true,
    name: 'channel_id',
  })
  channelId: string;

  @property({
    type: 'string',
    required: true,
    name: 'channel_type',
  })
  channelType: string;

  @property({
    type: 'number',
    default: 0,
  })
  status?: number;

  @property({
    type: 'string',
  })
  subject?: string;

  @property({
    type: 'string',
    name: 'to_user_id',
  })
  toUserId?: string;

  @property({
    type: 'string',
    name: 'parent_message_id',
  })
  parentMessageId?: string;

  constructor(data?: Partial<Message>) {
    super(data);
  }
}

export interface MessageRelations {
  
}

export type MessageWithRelations = Message & MessageRelations;
