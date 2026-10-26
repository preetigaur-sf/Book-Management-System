import {Entity, model, property} from '@loopback/repository';

@model({
  settings: {
    strict: true,
    postgresql: {
      schema: 'main',
      table: 'chat_channels',
    },
  },
})
export class ChatChannel extends Entity {
  @property({
    type: 'string',
    id: true,
    generated: false,
    required: true,
  })
  id: string;

  @property({
    type: 'string',
    name: 'channel_type',
    required: true,
  })
  channelType: string;

  @property({
    type: 'string',
    name: 'created_by',
  })
  createdBy?: string;

  @property({
    type: 'string',
    name: 'user_one_id',
  })
  userOneId?: string;

  @property({
    type: 'string',
    name: 'user_two_id',
  })
  userTwoId?: string;

  @property({
    type: 'date',
    name: 'created_on',
  })
  createdOn?: Date;

  constructor(data?: Partial<ChatChannel>) {
    super(data);
  }
}

export interface ChatChannelRelations {}

export type ChatChannelWithRelations = ChatChannel & ChatChannelRelations;
