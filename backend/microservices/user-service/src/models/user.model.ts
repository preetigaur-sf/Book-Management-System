
import {Entity, model, property} from '@loopback/repository';

@model({
  settings: {
    postgresql: {
      table: 'users',
    },
  },
})
export class User extends Entity {
  @property({
    type: 'number',
    id: true,
    generated: true,
  })
  id?: number;

  @property({
    type: 'string',
    required: true,
    length: 50,
    postgresql: {
      columnName: 'first_name',
    },
  })
  first_name: string;

  @property({
    type: 'string',
    length: 50,
    postgresql: {
      columnName: 'last_name',
    },
  })
  last_name?: string;

  @property({
    type: 'string',
    required: true,
    length: 255,
  })
  email: string;

  @property({
    type: 'string',
    required: true,
    length: 255,
  })
  password: string;

  @property({
    type: 'number',
    required: true,
  })
  role_id: number;

  @property({
    type: 'array',
    itemType: 'string',
    postgresql: {
      dataType: 'jsonb',
    },
  })
  permissions?: string[];

  @property({
    type: 'date',
  })
  created_at?: Date;

  @property({
    type: 'date',
  })
  updated_at?: Date;

  constructor(data?: Partial<User>) {
    super(data);
  }
}

export interface UserRelations {}

export type UserWithRelations = User & UserRelations;
