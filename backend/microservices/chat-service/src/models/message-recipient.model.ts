import {belongsTo, model, property} from '@loopback/repository';
import {UserModifiableEntity} from '@sourceloop/core';
import {Message} from './message.model';

@model({
  settings: {
    postgresql: {
      table: 'message_recipients',
    },
  },
})
export class MessageRecipient extends UserModifiableEntity {
  @property({
    type: 'string',
    id: true,
    generated: true,
  })
  id?: string;

  @property({
    type: 'string',
    required: true,
    name: 'channel_id',
  })
  channelId: string;

  @belongsTo(
    () => Message,
    {
      name: 'message',
    },
    {
      name: 'message_id',
    },
  )
  messageId: string;

  @property({
    type: 'string',
    required: true,
    name: 'recipient_id',
  })
  recipientId: string;

  @property({
    type: 'string',
    name: 'forwarded_by',
  })
  forwardedBy?: string;

  @property({
    type: 'boolean',
    default: false,
    name: 'is_favorite',
  })
  isFavorite?: boolean;

  @property({
    type: 'boolean',
    default: false,
    name: 'is_forwarded',
  })
  isForwarded?: boolean;

  @property({
    type: 'boolean',
    default: false,
    name: 'is_read',
  })
  isRead?: boolean;

  constructor(data?: Partial<MessageRecipient>) {
    super(data);
  }
}

export interface MessageRecipientRelations {
  message?: Message;
}

export type MessageRecipientWithRelations = MessageRecipient &
  MessageRecipientRelations;
