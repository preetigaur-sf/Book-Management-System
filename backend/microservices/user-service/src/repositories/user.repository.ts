
import {inject} from '@loopback/core';
import {
  DefaultCrudRepository,
} from '@loopback/repository';

import {UserDataSource} from '../datasources/user.datasource';
import {User, UserRelations} from '../models/user.model';

export class UserRepository extends DefaultCrudRepository<
  User,
  typeof User.prototype.id,
  UserRelations
> {
  constructor(
    @inject('datasources.User')
    dataSource: UserDataSource,
  ) {
    super(User, dataSource);
  }
}
