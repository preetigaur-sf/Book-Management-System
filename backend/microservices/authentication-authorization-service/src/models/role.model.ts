import {Entity, model, property,} from '@loopback/repository';


@model({
  settings: {
    postgresql: {
      table: 'roles',
    },
  },
})
export class Role extends Entity {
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
  })
  name: string;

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

  constructor(data?: Partial<Role>) {
    super(data);
  }
}

export interface RoleRelations {
}

export type RoleWithRelations = Role & RoleRelations;
